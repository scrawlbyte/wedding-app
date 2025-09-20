import React from "react";

interface Props {
  onClose: () => void;
  onConfirm: () => void;
}

export default function TermsModal({ onClose, onConfirm }: Props) {
  return (
    <div className="fixed inset-0 bg-black bg-opacity-40 flex items-center justify-center z-50 px-4">
      <div className="bg-white rounded-xl p-4 sm:p-6 w-full max-w-xl shadow-lg text-left relative">
        <button
          onClick={onClose}
          className="absolute -top-2 -right-1 bg-red-600 rounded-full text-white hover:text-gray-700"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            className="h-5 w-5 sm:h-6 sm:w-6"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M6 18L18 6M6 6l12 12"
            />
          </svg>
        </button>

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
          className="w-full border border-blue-500 text-blue-600 font-semibold py-2 hover:bg-blue-50 transition text-sm sm:text-base"
        >
          Zahlungspflichtig bestellen
        </button>
      </div>
    </div>
  );
}
