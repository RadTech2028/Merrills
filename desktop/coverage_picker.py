"""Account-specific material choices from the live Rad Review bank."""
import re
from PySide6.QtCore import Qt
from PySide6.QtWidgets import (
    QHBoxLayout, QHeaderView, QLabel, QLineEdit, QPushButton,
    QTreeWidget, QTreeWidgetItem, QVBoxLayout, QWidget,
)
from controls import MIX, NAMES, COURSES


class MaterialPicker(QWidget):
    def __init__(self, controller, summary):
        super().__init__()
        self.controller = controller
        self.uid = controller.uid
        self.summary = summary
        self.ready = False
        self.custom = controller.coverage is not None
        self.leaves = {}
        self.parents = {}
        box = QVBoxLayout(self)
        box.setSpacing(10)
        self.help = QLabel("Clear the list, then check the courses, chapters or topics you’ve covered. "
                           "Your choices apply to all desktop sets, including reviews and warm-ups.")
        self.help.setObjectName("muted")
        self.help.setWordWrap(True)
        box.addWidget(self.help)
        tools = QHBoxLayout()
        box.addLayout(tools)
        self.search = QLineEdit()
        self.search.setPlaceholderText("Search courses, chapters and topics")
        self.search.setClearButtonEnabled(True)
        self.search.textChanged.connect(self.filter)
        tools.addWidget(self.search, 1)
        self.all_button = QPushButton("Select all")
        self.none_button = QPushButton("Clear all")
        for button, state in [(self.all_button, True), (self.none_button, False)]:
            button.setAutoDefault(False)
            button.clicked.connect(lambda checked=False, state=state: self.bulk(state))
            tools.addWidget(button)
        self.tree = QTreeWidget()
        self.tree.setHeaderLabels(["Material", "Questions"])
        self.tree.setColumnCount(2)
        header = self.tree.header()
        header.setStretchLastSection(False)
        header.setSectionResizeMode(0, QHeaderView.Stretch)
        header.setSectionResizeMode(1, QHeaderView.ResizeToContents)
        self.tree.setIndentation(21)
        self.tree.setWordWrap(True)
        self.tree.setHorizontalScrollBarPolicy(Qt.ScrollBarAlwaysOff)
        self.tree.setSelectionMode(QTreeWidget.NoSelection)
        self.tree.setFocusPolicy(Qt.StrongFocus)
        self.tree.itemChanged.connect(self.changed)
        box.addWidget(self.tree, 1)
        self.status = QLabel()
        self.status.setWordWrap(True)
        self.status.setObjectName("accent")
        box.addWidget(self.status)
        self.note = QLabel()
        self.note.setWordWrap(True)
        self.note.setObjectName("muted")
        box.addWidget(self.note)
        self.setEnabled(False)
        if self.uid:
            self.status.setText("Loading questions from your account…")
            controller.web.call("materials", self.uid, done=self.populate)
        else:
            self.status.setText("Sign in to choose material for your account.")

    def populate(self, rows):
        if not rows or self.uid != self.controller.uid:
            self.status.setText("No material available yet. Reopen Settings after connecting.")
            return
        chosen = set(self.controller.coverage or [])
        self.tree.blockSignals(True)
        groups = dict(zip(MIX, NAMES))

        def order(row):
            course, chapter, topic = row["path"]
            number = re.match(r"Ch\. (\d+)", chapter)
            return (MIX.index(row["group"]), course, int(number[1]) if number else 0,
                    chapter.casefold(), topic.casefold())

        tagged = {tuple(r["path"][:2]) for r in rows if r["path"][2]}
        for row in sorted(rows, key=order):
            course, unit, topic = row["path"]
            code = course.upper().replace("-", " ")
            name = COURSES.get(course[-3:], "")
            path = [groups[row["group"]], f"{code}   {name}".strip(), unit]
            if topic:
                path.append(topic)
            elif (course, unit) in tagged:
                path.append("General questions")
            parent = self.tree
            for level, label in enumerate(path):
                prefix = tuple(path[:level+1])
                if level < len(path)-1 and prefix in self.parents:
                    parent = self.parents[prefix]
                    continue
                item = QTreeWidgetItem(parent, [label, ""])
                item.setFlags(item.flags() | Qt.ItemIsUserCheckable)
                item.setToolTip(0, " › ".join(path[:level+1]))
                item.setTextAlignment(1, Qt.AlignCenter)
                item.setCheckState(0, Qt.Unchecked)
                if level < len(path)-1:
                    self.parents[prefix] = item
                    item.setExpanded(level == 0)
                    if not level:
                        font = item.font(0)
                        font.setBold(True)
                        item.setFont(0, font)
                parent = item
            item.setText(1, str(row["count"]))
            item.setCheckState(0, Qt.Checked if not self.custom or row["key"] in chosen else Qt.Unchecked)
            self.leaves[row["key"]] = (item, row["count"], row["group"])
        self.tree.blockSignals(False)
        self.ready = True
        self.setEnabled(True)
        self.refresh()

    def selection(self):
        if not self.custom:
            return None
        return [key for key, (item, _, _) in self.leaves.items() if item.checkState(0) == Qt.Checked]

    def filter(self, query):
        term = query.strip().casefold()
        self.all_button.setText("Select matches" if term else "Select all")
        self.none_button.setText("Clear matches" if term else "Clear all")
        for item, _, _ in self.leaves.values():
            item.setHidden(term not in item.toolTip(0).casefold())
        for path, item in reversed(self.parents.items()):
            item.setHidden(all(item.child(i).isHidden() for i in range(item.childCount())))
            item.setExpanded(bool(term) or len(path) == 1)

    def bulk(self, checked):
        self.custom = bool(self.search.text().strip()) or not checked
        self.tree.blockSignals(True)
        for item, _, _ in self.leaves.values():
            if not item.isHidden():
                item.setCheckState(0, Qt.Checked if checked else Qt.Unchecked)
        self.refresh()

    def changed(self, item, column):
        if not self.ready or column:
            return
        self.custom = True
        self.tree.blockSignals(True)
        state = item.checkState(0)
        stack = [item]
        while stack:
            node = stack.pop()
            if node.isHidden():
                continue
            if node.childCount():
                stack.extend(node.child(i) for i in range(node.childCount()))
            else:
                node.setCheckState(0, state)
        self.refresh()

    def refresh(self):
        self.tree.blockSignals(True)
        total = selected = 0
        for item, count, _ in self.leaves.values():
            total += count
            if item.checkState(0) == Qt.Checked:
                selected += count
            item.setData(1, Qt.UserRole, (count if item.checkState(0) == Qt.Checked else 0, count))
        for item in reversed(self.parents.values()):
            counts = [item.child(i).data(1, Qt.UserRole) for i in range(item.childCount())]
            n, size = map(sum, zip(*counts))
            item.setData(1, Qt.UserRole, (n, size))
            item.setText(1, f"{n:,} / {size:,}")
            item.setCheckState(0, Qt.Checked if n == size else Qt.PartiallyChecked if n else Qt.Unchecked)
        self.tree.blockSignals(False)
        summary = f"{selected:,} of {total:,} questions selected"
        self.status.setText(summary)
        self.summary.setText(summary + "   ·   Edit in Covered material")
        self.note.setText(("New topics stay unchecked until you select them." if self.custom
                           else "All material is included, including new topics.")
                          + " Counts are before difficulty, weights and repeat limits.")

