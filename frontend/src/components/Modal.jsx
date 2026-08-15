const Modal = ({ isOpen, title, children, onClose }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm">
      <div className="glass-card w-full max-w-2xl rounded-3xl p-6">
        <div className="mb-5 flex items-center justify-between">
          <h2 className="text-xl font-semibold text-[var(--text)]">{title}</h2>
          <button type="button" onClick={onClose} className="subtle-button px-3 py-2 text-sm">
            Close
          </button>
        </div>
        {children}
      </div>
    </div>
  );
};

export default Modal;
