import { useEffect, useState } from "react";

type Template = {
  id: string;
  name: string;
  img: string;
};
export default function TemplatePicker({
  onSelect,
}: {
  onSelect: (templateId: string) => void;
}) {
  const [templates, setTemplates] = useState<Template[]>([]);
  const [selected, setSelected] = useState<string>("");
  useEffect(() => {
    const fetchTemplates = async () => {
      try {
        const res = await fetch("/api/templates"); // make sure this route exists
        const data = await res.json();

        if (data.success) {
          setTemplates(data.templates);
        } else {
          console.error("Template fetch failed:", data.message);
        }
      } catch (error) {
        console.error("Error fetching templates:", error);
      }
    };

    fetchTemplates();
  }, []);
  return (
    <div className="grid grid-cols-2 gap-8 px-6 max-w-4xl">
      {templates.map((tpl) => (
        <button
          key={tpl.id}
          onClick={() => {
            setSelected(tpl.id);
            onSelect(tpl.id);
          }}
          className={`h-72 bg-cover bg-center rounded-lg overflow-hidden shadow-md transform transition-all duration-200  border-2 ${
            selected === tpl.id ? "border-blue-500" : "border-transparent"
          }`}
          style={{ backgroundImage: `url(${tpl.img})` }}
        >
          <div className="w-full h-full bg-black bg-opacity-40 flex items-end p-4 text-white text-lg font-semibold">
            {tpl.name}
          </div>
        </button>
      ))}
    </div>
  );
}
