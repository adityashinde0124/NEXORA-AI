import React from 'react';
import { useChat } from '../../context/ChatContext.jsx';
import { formatFileSize } from '../../utils/formatters.js';
import { X, FileText, Image as ImageIcon } from 'lucide-react';

export const FileUploadPreview = () => {
  const { attachments, removeAttachment } = useChat();

  if (!attachments || attachments.length === 0) return null;

  return (
    <div className="flex flex-wrap gap-2 px-3 py-2 border-b border-white/5 bg-nexora-surface/40">
      {attachments.map((file, index) => (
        <div
          key={index}
          className="group relative flex items-center gap-2 pl-2 pr-1.5 py-1 rounded-lg bg-nexora-surface border border-nexora-violet/30 text-xs text-white shadow-sm"
        >
          {file.previewUrl ? (
            <img
              src={file.previewUrl}
              alt={file.name}
              className="w-7 h-7 rounded object-cover border border-white/10"
            />
          ) : (
            <FileText className="w-4 h-4 text-nexora-cyan shrink-0" />
          )}

          <div className="flex flex-col max-w-[130px]">
            <span className="font-medium truncate">{file.name}</span>
            <span className="text-[10px] text-nexora-muted">{formatFileSize(file.size)}</span>
          </div>

          <button
            onClick={() => removeAttachment(index)}
            className="p-1 rounded-md text-nexora-muted hover:text-red-400 hover:bg-white/5 transition ml-1"
            title="Remove attachment"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      ))}
    </div>
  );
};

