# To Do 

[ ] Add extension Request form to the assessments page students/assigments in the footer along with additonal web resources 

[ ] Add Attendance Tracking to instructor dashboard 

[ ] Integrate with Google Classroom 

# GitHub Classroom Integration
This section outlines the integration of GitHub Classroom with the coding website, allowing for seamless management of assignments, student repositories, and instructor tools.
+--------------------------------------------------------------+
|                      (My App)                                |
|--------------------------------------------------------------|
| - User auth & profiles                                       |
| - Course/assignment catalog                                  |
| - GitHub integration module (API calls, webhooks)            |
| - Analytics dashboard                                        |
| - Feedback & grading UI                                      |
+--------------------------------------------------------------+
        |                ▲
        | REST API Calls | Webhooks
        ▼                |
+-------------------+    |
|  GitHub Classroom |    |
|  (Teacher Portal) |----+
|  - Assignment mgmt|
|  - Student repos  |
+-------------------+
        |
        | GitHub REST / GraphQL API
        ▼
+-------------------+
| GitHub Repos      |
| (Per student/team)|
+-------------------+
