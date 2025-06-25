import React from "react";

interface Props {
  onClose: () => void;
  onConfirm: () => void;
}

export default function TermsModal({ onClose, onConfirm }: Props) {
  return (
    <div className="fixed inset-0 bg-black bg-opacity-40 flex items-center justify-center z-50 px-4">
      <div className="bg-white rounded-xl p-4 sm:p-6 w-full max-w-xl shadow-lg text-left">
        <p className="text-gray-700 text-sm sm:text-base mb-8">
          Es gelten unsere{" "}
          <span className="text-blue-600">
            Allgemeinen Geschäftsbedingungen
          </span>
          . Informationen zum Datenschutz finden Sie in unserer{" "}
          <span className="text-blue-600">Datenschutzerklärung</span>.
        </p>

        <button
          onClick={onConfirm}
          className="w-full border border-blue-500 text-blue-600 font-semibold py-2  hover:bg-blue-50 transition text-sm sm:text-base"
        >
          Zahlungspflichtig bestellen
        </button>
      </div>
    </div>
  );
}
