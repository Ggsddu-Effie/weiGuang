export default function MessageBubble({ role, content }) {
  return (
    <div className={`bubble bubble--${role}`}>
      <p>{content}</p>
    </div>
  );
}
