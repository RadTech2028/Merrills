# Rad Review Desktop Companion

Download or clone the complete Merrills repository on Windows x64. Keep
the desktop folder alongside the website assets and data. With 64-bit
Python 3.10 through 3.14 installed, double-click **Install and test.cmd**
in this folder. It creates a private environment, installs the pinned
dependencies, runs local demo tests and opens the app. Use **Open RadReview.cmd**
on subsequent launches. Exit via the system tray before updating.

The dashboard uses the website’s Lucide sprite and course palette.
Today’s bars compare the number of answers by course with today’s busiest
course. Confident shows the mastery count out of the available questions.
The three cards show today’s accuracy, day streak and reviews due.

Choose Fixed for a regular interval, Random for a new delay between two
limits, or Active usage to count only eligible time at your computer.
Study hours and an optional quiet break determine when reminders can appear.
The reminder style, application rules and minimum gap can change timing.

Morning warm-up is off by default. Notifications only sends a reminder,
while Open questions starts a session. The positioning share applies only
to warm-up. If positioning is the only enabled group, it gets all picks.

Under Question selection, drag a divider or use the percentage controls.
The starting mix totals 100%. Focus choices, due mistakes and available
questions affect the actual proportions. Set a group to zero to skip it
during regular sessions. Search topics and chapters by typing in the list.

The dashboard shows a live countdown while the schedule is active.
New installations open question sets every 30 minutes during study hours
and keep the schedule after the website target. Progress targets controls
what happens after the target. Study schedule provides an optional daily cap.
General includes Always on top for the dashboard and questions.
In-app shortcuts are Ctrl+Shift+S (snooze), Ctrl+Shift+D (dashboard),
and Ctrl+Shift+J (answer now).

Answer now opens your configured set in the main window. Dashboard and
Resume set let you switch views without losing the current question.
One click checks single answers. For multiple selections, use Check answer.
Rate your recall with Again, Hard, Good or Easy (keys 1 to 4) to advance.
Unrecorded warm-ups use Next question instead. Esc dismisses the set.

To study only covered material, sign in and open Settings > Question
selection > Covered material. Clear all, expand the groups, check your
courses, chapters or topics, and save. These choices are kept per account
on this computer. New topics are excluded from a custom selection. New
questions in a checked topic are included. Select all with the search box
empty to return to the full bank, including future topics. Difficulty,
question mix and repeat limits further narrow the selection.

Regular answers count as practice on the signed-in account. Ratings are
separate from correctness. Desktop practice tracks focused study time and
requests sync after each set. Wait for Saved to your account before switching
devices. Unrecorded warm-ups do not save answers, ratings or study time.
Both platforms pause after three minutes without interaction. Dismissing a
recorded prompt credits focused time without submitting an answer. Practice
ratings and flashcard ratings are independent. Only actual flashcard study
adds to cards viewed and rated.

For the verified website owner, the square flag beside Bookmark toggles
the question in Admin > Flagged content. A filled flag means marked.
Flags are separate from bookmarks and reports. Student accounts and
student preview do not have flag controls.

## Source build sign-in

Email sign-in works directly. For Google sign-in, provide the restricted
Firebase desktop client key in RADREVIEW_DESKTOP_API_KEY before launch
or supply desktop_client.py defining DESKTOP_API_KEY when packaging a
local build. Keep that file out of Git. No service credentials are needed.
