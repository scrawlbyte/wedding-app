import { useState } from "react";
import { videoTemplates } from "../../api/render-video/video-templates/templates";

export default function TemplatePicker({ onSelect }: { onSelect: (templateId: string) => void }) {
  const [selected, setSelected] = useState<string>("");

  return (
    <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
      {videoTemplates.map((tpl) => (
        <button
          key={tpl.id}
          className={`p-4 border rounded ${selected === tpl.id ? "bg-blue-200" : "bg-white"}`}
          onClick={() => {
            setSelected(tpl.id);
            onSelect(tpl.id);
          }}
        >
          <h2 className="text-lg font-bold">{tpl.name}</h2>
          <p className="text-sm">{tpl.description}</p>
        </button>
      ))}
    </div>
  );
}
