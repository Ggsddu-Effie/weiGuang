import { forwardRef } from "react";

const ExportCard = forwardRef(function ExportCard({ diaryData }, ref) {
  if (!diaryData) return null;
  const { date, title, body, observation } = diaryData;

  return (
    <div ref={ref} className="export-card">
      <div className="diary-spacer" />
      <p className="diary-date">{date}</p>
      <h2 className="diary-title">{title}</h2>
      <div className="diary-body">
        {body.split("\n\n").filter((para) => !para.trim().startsWith("在微光看来")).map((para, i) => (
          <p key={i}>{para}</p>
        ))}
      </div>
      {observation && <p className="diary-observation">{observation}</p>}
      <div className="diary-spacer" />
      <img className="export-logo" src="/logo.png" alt="" />
    </div>
  );
});

export default ExportCard;
