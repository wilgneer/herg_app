import { useEffect, useState } from 'react';
import { XCircle, CheckCircle2, WifiOff, AlertTriangle } from 'lucide-react';
import { useToast } from '../../context/ToastContext';

const ICONS = {
  error:   <XCircle size={17} />,
  success: <CheckCircle2 size={17} />,
  offline: <WifiOff size={17} />,
  warning: <AlertTriangle size={17} />,
};

export default function Toast() {
  const { toast } = useToast();
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (!toast) { setVisible(false); return; }
    const t = setTimeout(() => setVisible(true), 10);
    return () => clearTimeout(t);
  }, [toast]);

  if (!toast) return null;

  return (
    <div className={`toast toast-${toast.type} ${visible ? 'show' : ''}`} key={toast.key}>
      {ICONS[toast.type] || ICONS.error}
      <span>{toast.msg}</span>
    </div>
  );
}
