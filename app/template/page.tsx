"use client";
import { useState } from "react";
import { withLayout } from "../../components/withLayout";
import TemplatePicker from "../videos/components/TemplatePicker";
import TermsModal from "../../components/modals/TermsModal";

function TemplatePage() {
  const [selectedTemplate, setSelectedTemplate] = useState<string | null>(null);

  const handleConfirm = async () => {
    const res = await fetch("/api/payment", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        templateId: selectedTemplate,
      }),
    });

    const data = await res.json();
    if (data.url) {
      window.location.href = data.url;
    } else {
      alert("Something went wrong");
    }
  };

  return (
    <div className="h-full pt-20 mb-8 bg-white flex flex-col items-center">
      <div className="bg-[#333333] text-white text-xl font-poiret px-6 py-3 rounded-2xl mb-6">
        Templates/Vorlagen
      </div>
      <div className="w-full max-w-5xl px-4 my-4 overflow-y-auto h-full">
        <TemplatePicker onSelect={setSelectedTemplate} />
      </div>

      {selectedTemplate && (
        <TermsModal
          onClose={() => setSelectedTemplate(null)}
          onConfirm={() => {
            handleConfirm();
            setSelectedTemplate(null);
          }}
        />
      )}
    </div>
  );
}

export default withLayout(TemplatePage);
