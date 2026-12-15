# Rad Review — Cleanup and Technical Review

Implementation brief for Codex. This is a proposal, not implemented code.

## 1. Remove the Grade Calculator
Remove the feature entirely: course-page UI, styles, module, imports, obsolete documentation and feature-specific tests. Handle obsolete local data safely without affecting unrelated student records. Do not replace it with another grade-tracking feature.

## 2. Universal bookmarking
Audit all study modes and question review screens. Add missing bookmark buttons wherever questions appear, including practice results, flashcards and incorrect-answer reviews where applicable. Every individual question on completed exam results must have a bookmark button. Do not add bookmarks during active exams. Reuse existing bookmark IDs, types and synchronization; avoid duplicates within each existing bookmark type. Keep administrator-only flags separate. Maintain consistent bookmark appearance and behavior.

## 3. Question bank loading — investigation only
Review startup loading, browser caching, version-based invalidation, background loading, prioritization of current-semester content, on-demand loading, lightweight indexes and mobile performance. Measure actual performance where possible. Preserve global search, cumulative practice, flashcards and progress tracking. Present trade-offs and a recommendation; do not refactor the loading architecture yet. Keeping all banks loaded on startup is acceptable.

## 4. Remove the Daily Quiz
Remove the homepage component, dedicated routes, selection/session logic, obsolete styles, documentation and feature-specific tests. Safely handle obsolete local storage. Preserve ordinary answers, confidence ratings, study history and bookmarks generated through past Daily Quizzes. Preserve shared functions used by other study modes. Do not replace it with another personalized quiz.

## 5. Automated testing and GitHub Actions
Review the existing tests and workflow (previously pull-request only). Use your judgment about testing on pushes to main, pull requests, manual execution, preventing broken publication, compatibility with GitHub Pages and avoiding unnecessary executions or paid usage. Implement sensible improvements. Run all applicable tests and retain unrelated coverage.

## 6. Firebase and local storage architecture
Audit student profiles, clinical records, question history, flashcard progress, mastery, ratings, bookmarks, study activity, semester overrides, theme and interface preferences, guest data, offline changes, IndexedDB, existing migrations, reads/writes, batching, listeners, conflicts, long-term growth and redundant records. Reassess what should follow a student's account versus remain local now that grades and Daily Quiz are being removed. Consider whether semester overrides should use the existing profile.

Math Lab results must remain outside Firebase synchronization. Preserve all student data. Use judgment on minor, demonstrably beneficial optimizations; present recommendations before major architectural changes. Do not introduce a separate sync engine or extra listeners without compelling reasons. Do not deploy changed security rules without approval.

## 7. Codebase cleanup
Remove confirmed dead routes, unused imports/functions, obsolete CSS, redundant logic, unused dependencies and outdated documentation related to the removals. Do not remove shared functionality or existing student records.

## 8. Preserve
Existing design and navigation, semester-aware homepage, expanded chest/abdomen guides, converted PRE I questions and original flashcards, randomized choices, improved bookmarks page, exam workflow, administrator-only flags, mastery and review intervals, Math Lab, clinical tracking, light/dark modes and desktop/mobile compatibility. Keep the site free; no paid services, AI APIs, deferred major features or unnecessary visual changes.

## Final report
Summarize removals, bookmarking fixes, technical changes, question-bank loading findings, Firebase/local storage findings, future recommendations, actual test results and remaining issues or decisions. The objective is to simplify, refine and stabilize Rad Review.
