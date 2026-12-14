import { forwardRef, useEffect, useImperativeHandle, useRef, useState } from 'react';

const RichEditor = forwardRef(function RichEditor({ onChange, placeholder, className = '', initialHtml = '' }, ref) {
  const elRef = useRef(null);
  const [empty, setEmpty] = useState(!initialHtml);

  useEffect(() => {
    if (initialHtml && elRef.current && !elRef.current.innerHTML) {
      elRef.current.innerHTML = initialHtml;
      setEmpty(!elRef.current.textContent?.trim() && !initialHtml.includes('<img'));
    }
  }, [initialHtml]);

  const emit = () => {
    const html = elRef.current?.innerHTML || '';
    setEmpty(!elRef.current?.textContent?.trim() && !html.includes('<img'));
    onChange?.(html);
  };

  useImperativeHandle(ref, () => ({
    exec(command, value = null) {
      elRef.current?.focus();
      document.execCommand(command, false, value);
      emit();
    },
    insertHtml(html) {
      elRef.current?.focus();
      document.execCommand('insertHTML', false, html);
      emit();
    },
    clear() {
      if (elRef.current) elRef.current.innerHTML = '';
      setEmpty(true);
      onChange?.('');
    },
    focus() { elRef.current?.focus(); },
  }), []); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div className="relative">
      {empty && placeholder && (
        <span className="pointer-events-none absolute left-0 top-0 text-[13px] text-faint select-none">
          {placeholder}
        </span>
      )}
      <div
        ref={elRef}
        role="textbox"
        aria-multiline="true"
        contentEditable
        suppressContentEditableWarning
        onInput={emit}
        className={`w-full text-[13px] text-ink outline-none min-h-[90px] max-h-[600px] resize-y scrollbar-app overflow-y-auto
                    leading-[1.6] [&_ul]:list-disc [&_ul]:pl-5 [&_ol]:list-decimal [&_ol]:pl-5
                    [&_a]:text-brand [&_a]:underline [&_code]:font-mono [&_code]:text-[12px]
                    [&_code]:bg-canvas [&_code]:rounded-[4px] [&_code]:px-[4px] [&_code]:py-[1px] ${className}`}
      />
    </div>
  );
});

export default RichEditor;
