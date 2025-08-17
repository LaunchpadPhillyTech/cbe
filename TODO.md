# To Do 

[ ] Add a "Request Extension" button to the student dashboard for each assignment

[ ] Implement a notification system for students when assignments are graded

[ ] Add extension Request form to the assessments page students/assigments in the footer along with additonal web resources 

[ ] Integrate with Google Classroom 

[ ] Instructor must be able to add new learning resources to the course catalog

[ ] Add a "Request Extension" button to the student dashboard for each assignment

[ ] Create a feedback form for students to provide input on the course content

[ ] Implement a grading rubric system for assignments

[ ] Create a FAQ section for common student inquiries

[ ] Add a dark mode toggle in user settings

[ ] Add sample student data 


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
