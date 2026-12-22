// escalate.js - finds complaints that missed their deadline and raises them to High priority.
// It runs when the lists are loaded, so no separate timer server is needed.
const Complaint = require("../models/Complaint");
const { notify, adminIds } = require("./notify");

function escalateOverdue() {
  const late = { status: { $ne: "Resolved" }, escalated: { $ne: true }, deadline: { $lt: new Date() } };

  return Complaint.find(late)
    .select("_id")
    .limit(20)
    .then((found) =>
      Promise.all(
        found.map((item) =>
          // the filter is checked again, so two requests cannot escalate the same complaint twice
          Complaint.findOneAndUpdate(
            { _id: item._id, escalated: { $ne: true } },
            { escalated: true, priority: "High", $push: { timeline: { status: "Escalated", note: "Deadline missed, priority raised to High" } } },
            { returnDocument: "after" }
          ).then((complaint) => {
            if (!complaint) return null;
            return adminIds().then((ids) =>
              notify([...ids, complaint.technician], `Overdue: ${complaint.title}`, complaint.trackingId)
            );
          })
        )
      )
    );
}

module.exports = { escalateOverdue };
