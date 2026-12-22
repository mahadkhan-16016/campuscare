// Timeline.js - the steps of a complaint, like parcel tracking
import { STATUSES } from "@/lib/constants";

export default function Timeline({ steps }) {
  const escalation = steps.find((item) => item.status === "Escalated");

  return (
    <>
      {escalation && <div className="alert alert-warning py-2">{escalation.note}</div>}
      <ol className="timeline">
        {STATUSES.map((status) => {
          const step = steps.find((item) => item.status === status);
          return (
            <li key={status} className={step ? "done" : ""}>
              <strong>{status}</strong>
              <p>{step ? step.note : "Waiting"}</p>
              {step && <small>{new Date(step.date).toLocaleString("en-US")}</small>}
            </li>
          );
        })}
      </ol>
    </>
  );
}
