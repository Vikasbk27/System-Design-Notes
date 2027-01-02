# Contributing

Thanks for helping improve these notes! Corrections, clearer explanations, extra examples and new labs are all welcome.

## Quick options
- **Just a question?** [Open an issue](../../issues/new/choose) with the "Question about a lesson" form.
- **Spotted a mistake?** Use the "Correction or improvement" form, or fix it yourself (below).

## Making a change (pull request)

`main` is protected: nobody pushes to it directly, and every pull request needs the repo owner's approval before it can be merged.

1. **Fork** the repo (button at the top right). If you've been added as a collaborator, you can skip forking and push a branch here instead.
2. Create a branch with a clear name:
   ```bash
   git switch -c fix/lesson-05-401-vs-403
   ```
3. Edit the Markdown in `Lessons/` (the source of truth). If you changed the review questions or answers, run:
   ```bash
   python3 Scripts/BuildQuiz.py
   ```
   and commit `QuizSite/Questions.js` too.
4. Push and open a pull request. Fill in the checklist in the PR description.
5. The **Check notes** workflow runs automatically. Then the owner reviews, and may ask for changes, approve, and merge.

## Branch name prefixes
| Prefix | For |
|---|---|
| `lesson-NN-topic` | A new lesson |
| `fix/…` | Correcting existing notes |
| `lab/…` | A new or improved lab |
| `chore/…` | README, tooling, cleanup |

## Style
- Keep explanations beginner-friendly; an analogy beats jargon.
- Mark anything that isn't from the video as *(added)*.
- In each lesson, `## Review questions` and `## Answers` must have the same number of items (one per line).
