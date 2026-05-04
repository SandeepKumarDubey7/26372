# Stage 1

REST API endpoints for campus notifications:

1. GET /api/notifications
Headers: Authorization: Bearer token
Response JSON:
{
  "status": "success",
  "data": [
    {
      "id": "1",
      "type": "Placement",
      "message": "hiring now",
      "isRead": false,
      "timestamp": "2026-04-22 10:00:00"
    }
  ]
}

2. POST /api/notifications/read
Request JSON:
{
  "notificationId": "1"
}
Response JSON:
{
  "status": "success"
}

Real time mechanism:
I will use Server-Sent Events (SSE) because notifications go from server to client only, and SSE is simple and fast.

# Stage 2

I suggest PostgreSQL for database because notifications have a clear structure (student id, type, message) and we can do relational queries easily.

DB Schema:
CREATE TABLE users (
  id INT PRIMARY KEY,
  name VARCHAR(100)
);

CREATE TABLE notifications (
  id SERIAL PRIMARY KEY,
  student_id INT,
  type VARCHAR(50),
  message TEXT,
  is_read BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

Problems with data volume:
Queries will get slow when there are millions of rows. 
Solution: Add indexes on student_id and created_at. Also move old data to an archive table.

SQL Query based on Stage 1:
SELECT * FROM notifications WHERE student_id = 1 AND is_read = FALSE ORDER BY created_at DESC;

# Stage 3

Is query accurate? Yes, it gets unread notifications for a student.
Why slow? It scans millions of rows because there is no index for studentID and isRead.
What to change: Add a composite index on (studentID, isRead, createdAt). This will make it fast.
Is adding indexes on every column effective? No, it wastes space and slows down inserts.

Query for placement in last 7 days:
SELECT studentID FROM notifications 
WHERE notificationType = 'Placement' 
AND createdAt >= NOW() - INTERVAL '7 days';

# Stage 4

Fetching on each page load is bad. 
Solution:
1. Cache the unread count in Redis so DB is not hit.
2. Use SSE to push new notifications so we don't need to fetch on every page load.
Tradeoffs: Redis adds complexity. SSE needs open connections on server.

# Stage 5

Shortcomings:
1. It runs in a loop so it will take a very long time for 50,000 students.
2. If it fails midway, we don't know who got the email. 

Redesign:
Save to DB first, then put the email tasks in a background queue like RabbitMQ. Background workers will send emails. If one fails, it can retry.

Revised Pseudocode:

function notify_all(student_ids: array, message: string):
  bulk_save_to_db(student_ids, message)
  
  for student_id in student_ids:
    push_to_app(student_id, message)
    queue.add("send_email", student_id, message)

# Stage 6

I implemented the code in stage6_priority_inbox folder.
To maintain top 10 efficiently with new notifications:
Use a Priority Queue (Min-Heap) of size 10. 
When a new notification comes, compare it with the smallest in heap. If it has higher priority, remove the smallest and add the new one. This takes O(log K) time.
