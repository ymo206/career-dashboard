
# Career Dashboard
## Development Log

**Student:** Yusuf Mohamoud  
**Course:** TCSS 490  
**Artifact:** 5 — Moonshot  
**Project:** Career Dashboard  
**Final Presentation:** December 7, 2026  
**Final Submission:** December 13, 2026  

## Project Overview

For Artifact 5, I'm expanding my original Internship Application Tracker into a larger Career Dashboard application.

The goal is to add more features for managing internship applications, organizing interviews, tracking application progress, and keeping job search information in one place.

This log documents my development sessions, problems, changes, and next steps.

---

## Week 6: November 15–21

### Session 1: Project Setup

**Date:** November 15, 2026  
**Start Time:**  
**End Time:**  
**Total Time:**  

**Work Completed:**

- Created a separate repository for Career Dashboard.
- Wrote `PROJECT-PLAN.md` to outline the project's goals, features, and development schedule.
- Created `CLAUDE.md` with instructions for organizing and developing the application.
- Established the initial project structure and development approach.

**Challenges:**

The main challenge at this stage was deciding how much to expand the original Internship Tracker while keeping the project manageable over five weeks.

**What I Learned:**

Breaking the application into smaller features should make it easier to manage development and track progress instead of trying to build everything at once.

**Next Steps:**

- Set up the application files.
- Build the dashboard layout.
- Add the initial application management features.
- Update the Artifact 5 card on my TCSS 490 portfolio.

---

### Session 2: Initial Dashboard

**Date:**  
**Start Time:**  
**End Time:**  
**Total Time:**  

**Work Completed:**

_To be completed after the session._

**Challenges:**

_To be completed after the session._

**What I Learned:**

_To be completed after the session._

**Next Steps:**

_To be completed after the session._

---


## Week 7: November 22–28

### Session 3: Application Board Improvements

**Date:** November 23, 2026

**Work Completed:**

- Updated `script.js` to add drag-and-drop support to the Application Board.
- Made application cards movable between different status columns.
- Added a status dropdown so users can change application statuses on mobile devices.
- Connected status changes to the dashboard statistics.
- Kept application data saved in localStorage after moving cards.
- Tested the new features on the deployed website.

**Testing Results:**

- Passed: Dragged an application from Saved to Applied.
- Passed: Refreshed the page and confirmed the status stayed saved.
- Passed: Changed an application's status using the mobile dropdown.

**Challenges:**

The main thing I had to work through was making sure that moving an application actually updated its saved status instead of only changing where the card appeared. I also wanted the board to work on phones, where dragging cards isn't always convenient.

**What I Learned:**

I got more practice connecting different parts of the application. Changing a status affects the board, the dashboard numbers, and the information saved in the browser. Testing each part helped me make sure they were working together.

**Next Steps:**

- Continue testing the Application Board.
- Improve the interface where needed.
- Look into better ways to store application data.
- Update my portfolio with Week 7 progress.

---

### Session 4: Continued Development

**Status:** Planned

**Next Steps:**

- Review the current application management features.
- Check for layout and usability issues on smaller screens.
- Continue improving the Career Dashboard before Week 8.

---

## Week 8: November 29–December 5

### Session 5: Full Dashboard Backup and Restore

**Date:** November 30, 2026

**Work Completed:**

- Updated `script.js` to add a full backup and restore feature.
- Added a Download Full Backup button to the Applications page.
- Made it possible to export applications, interviews, and resume entries together in one JSON file.
- Added a Restore Backup button that lets users import their saved information.
- Added checks for the backup file and a confirmation message before replacing existing data.
- Kept the existing localStorage system and drag-and-drop Application Board working.
- Tested the new features on the deployed website.

**Testing Results:**

- Passed: Both backup and restore buttons appeared on the Applications page.
- Passed: Download Full Backup saved a JSON file.
- Passed: Restore Backup imported the saved file.
- Passed: Applications, interviews, and resumes stayed saved after refreshing.
- Passed: Drag and drop still worked on the Application Board.

**Challenges:**

The main thing I wanted to avoid was losing the information already saved in the dashboard. Since the app uses localStorage, I needed the restore feature to check the backup file and ask before replacing anything.

**What I Learned:**

I got more practice working with JSON files and saving information in the browser. I also saw why testing older features matters when adding something new. The backup feature worked, but I still checked the Application Board to make sure I hadn't affected the changes from Week 7.

**Next Steps:**

- Continue checking the dashboard for bugs.
- Improve anything that doesn't work well on mobile.
- Prepare a short demonstration for the December 7 show and tell.
- Update the Artifact 5 portfolio card with this week's progress.

---

## Week 9: December 6–12

### Session 7: Testing and Deployment

**Date:**  
**Start Time:**  
**End Time:**  
**Total Time:**  

**Work Completed:**

_To be completed after the session._

**Challenges:**

_To be completed after the session._

**What I Learned:**

_To be completed after the session._

**Next Steps:**

_To be completed after the session._

---

### Session 8: Final Demonstration and Improvements

**Date:**  
**Start Time:**  
**End Time:**  
**Total Time:**  

**Work Completed:**

_To be completed after the session._

**Challenges:**

_To be completed after the session._

**What I Learned:**

_To be completed after the session._

**Next Steps:**

_To be completed after the session._

---

## Final Project Reflection

_To be completed near the December 13 submission._

### What I Built

_To be completed._

### Biggest Challenges

_To be completed._

### What I Learned

_To be completed._

### What I Would Improve

_To be completed._

---

## Development Notes

I will continue adding sessions as I work on the project. Each entry should reflect what I actually worked on, including any problems I encountered and how I addressed them.

The development log will be updated alongside the repository throughout the project.
