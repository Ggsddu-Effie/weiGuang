export default function DiaryCardExpanded({ diaryData, onClose, onSave }) {
  const { date, title, body, observation } = diaryData;

  return (
    <div className="expanded-overlay" onClick={onClose}>
      <div className="expanded-card" onClick={(e) => e.stopPropagation()}>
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
        <button className="save-photo-btn" onClick={() => onSave(diaryData)}>保存图片</button>
      </div>
    </div>
  );
}
