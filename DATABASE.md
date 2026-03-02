# Internova — Database Schema Documentation

## 🗄 Collections Overview

Internova uses **two MongoDB collections** with a **one-to-many relationship**:

```
┌──────────────┐       1 : N       ┌──────────────────┐
│    users      │──────────────────▶│   attendances     │
│  (collection) │                   │   (collection)    │
└──────────────┘                   └──────────────────┘
```

A single **User** can have **many Attendance** records.
The `userId` field in the `attendances` collection references `users._id`.

---

## 📋 Users Collection

| Field            | Type       | Required | Default     | Description                          |
|------------------|------------|----------|-------------|--------------------------------------|
| `_id`            | ObjectId   | auto     | auto        | MongoDB primary key                  |
| `fullName`       | String     | Yes      | —           | Student's full name (max 100 chars)  |
| `email`          | String     | Yes      | —           | Unique, lowercase, validated format  |
| `password`       | String     | Yes      | —           | bcrypt hashed (12 salt rounds)       |
| `role`           | String     | No       | `'student'` | Enum: `student`, `admin`             |
| `school`         | String     | No       | `''`        | Institution name                     |
| `course`         | String     | No       | `''`        | Academic program                     |
| `companyName`    | String     | No       | `''`        | Internship company                   |
| `companyAddress` | String     | No       | `''`        | Company location                     |
| `internshipRole` | String     | No       | `''`        | Position/title at company            |
| `requiredHours`  | Number     | No       | `500`       | Total OJT hours to complete          |
| `birthday`       | Date       | No       | `null`      | Date of birth                        |
| `createdAt`      | Date       | auto     | auto        | Mongoose timestamp                   |
| `updatedAt`      | Date       | auto     | auto        | Mongoose timestamp                   |

### Indexes
- `email`: unique index (enforced by Mongoose schema)

### Security
- `password` field has `select: false` — never returned in queries by default
- Password is hashed via `pre('save')` middleware using bcrypt with cost factor 12

---

## 📋 Attendances Collection

| Field        | Type       | Required | Default        | Description                              |
|-------------|------------|----------|----------------|------------------------------------------|
| `_id`       | ObjectId   | auto     | auto           | MongoDB primary key                      |
| `userId`    | ObjectId   | Yes      | —              | Reference to `users._id`                 |
| `date`      | String     | Yes      | —              | `YYYY-MM-DD` format for easy filtering   |
| `timeIn`    | Date       | Yes      | —              | Exact clock-in timestamp                 |
| `timeOut`   | Date       | No       | `null`         | Exact clock-out timestamp                |
| `totalHours`| Number     | No       | `0`            | Calculated rendered hours (2 decimals)   |
| `status`    | String     | No       | `'clocked-in'` | Enum: `clocked-in`, `completed`          |
| `notes`     | String     | No       | `''`           | Optional daily notes (max 500 chars)     |
| `createdAt` | Date       | auto     | auto           | Mongoose timestamp                       |
| `updatedAt` | Date       | auto     | auto           | Mongoose timestamp                       |

### Indexes
- `userId`: indexed for fast user-specific queries
- Compound index: `{ userId: 1, date: 1 }` for efficient lookup

---

## ⏱ How Hours Are Calculated

The calculation happens in the `Attendance` model's instance method:

```javascript
attendanceSchema.methods.calculateHours = function () {
  if (this.timeIn && this.timeOut) {
    const diffMs = this.timeOut.getTime() - this.timeIn.getTime();
    this.totalHours = Math.round((diffMs / (1000 * 60 * 60)) * 100) / 100;
    this.status = 'completed';
  }
  return this.totalHours;
};
```

### Step-by-step:
1. **Time In**: User sends `POST /api/attendance/time-in` → a new record is created with `timeIn = new Date()` and `status = 'clocked-in'`
2. **Time Out**: User sends `PUT /api/attendance/time-out` → the system finds the active record for today
3. **Calculation**: `timeOut - timeIn` in milliseconds → converted to hours → rounded to 2 decimal places
4. **Status**: Automatically set to `'completed'`

### Example:
```
timeIn:     2026-03-02T08:00:00.000Z
timeOut:    2026-03-02T17:30:00.000Z
diffMs:     34,200,000 ms
totalHours: 34200000 / 3600000 = 9.50 hours
```

### Summary Aggregation:
The dashboard uses MongoDB aggregation to sum all hours:
```javascript
Attendance.aggregate([
  { $match: { userId: userId } },
  { $group: {
      _id: null,
      totalRenderedHours: { $sum: '$totalHours' },
      totalDays: { $sum: 1 },
      completedDays: { $sum: { $cond: [{ $eq: ['$status', 'completed'] }, 1, 0] } }
  }}
]);
```

---

## 📄 How Reports Are Generated

PDF reports are generated server-side using **PDFKit**:

1. **Request**: User (or admin) hits the report endpoint
2. **Data fetch**: All `completed` attendance records for the user, sorted by date ascending
3. **Aggregation**: Total rendered hours computed via `reduce()`
4. **PDF creation**: PDFKit generates an A4 document with:
   - Header: System name + report title
   - Student Info: Name, email, school, company, hours summary
   - Table: Date | Time In | Time Out | Hours for each record
   - Footer: Generation date
5. **Streaming**: PDF is piped directly to the HTTP response (no file saved on disk)
6. **Download**: Client receives a blob and triggers browser download

---

## 🔗 Relationship Query Example

To get a student's complete profile with attendance:

```javascript
// Get user
const user = await User.findById(userId);

// Get their attendance (populated approach not needed — userId is the foreign key)
const logs = await Attendance.find({ userId })
  .sort({ date: -1 })
  .lean();

// Aggregate total hours
const result = await Attendance.aggregate([
  { $match: { userId: user._id } },
  { $group: { _id: null, total: { $sum: '$totalHours' } } }
]);
```
