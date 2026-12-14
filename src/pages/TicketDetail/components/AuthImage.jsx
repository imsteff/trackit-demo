import { useEffect, useState } from 'react';
import api from '../../../services/api';

export default function AuthImage({ path, alt = '', className = '' }) {
  const [url, setUrl] = useState(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let objectUrl;
    let active = true;
    setFailed(false);
    setUrl(null);

    api.get(path, { responseType: 'blob' })
      .then((res) => {
        if (!active) return;
        objectUrl = URL.createObjectURL(res.data);
        setUrl(objectUrl);
      })
      .catch(() => { if (active) setFailed(true); });

    return () => {
      active = false;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [path]);

  if (failed) {
    return (
      <div className={`flex items-center justify-center bg-canvas text-faint ${className}`}>
        <i className="ti ti-photo-off text-[16px]" />
      </div>
    );
  }
  if (!url) {
    return <div className={`bg-line-soft animate-pulse ${className}`} />;
  }
  return <img src={url} alt={alt} className={className} />;
}
