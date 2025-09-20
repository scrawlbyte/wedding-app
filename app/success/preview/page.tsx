"use client";

import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { PDFTemplate } from '../components/PDFTemplate';

export default function PreviewPage() {
  const [testWeddingDetails, setTestWeddingDetails] = useState({
    brideName: "Sarah",
    groomName: "Michael",
    marriageDate: "15. Dezember 2024",
    location: "Schloss Schönbrunn, Wien"
  });
  const [isLoadingWeddingData, setIsLoadingWeddingData] = useState(true);

  // Fetch wedding details from API
  const fetchWeddingDetails = async () => {
    try {
      setIsLoadingWeddingData(true);
      const response = await axios.get("/api/user/marriage");
      
      if (response.data.success) {
        const marriageData = response.data.data;
        
        // Format the date to German format
        const formattedDate = new Date(marriageData.date).toLocaleDateString('de-DE', {
          day: '2-digit',
          month: 'long',
          year: 'numeric'
        });

        setTestWeddingDetails({
          brideName: marriageData.brideName,
          groomName: marriageData.groomName,
          marriageDate: formattedDate,
          location: marriageData.place,
        });
      }
    } catch (error) {
      console.error("Error fetching wedding details:", error);
      // Keep default values if API fails
    } finally {
      setIsLoadingWeddingData(false);
    }
  };

  useEffect(() => {
    fetchWeddingDetails();
  }, []);

  return (
    <div className="min-h-screen bg-gray-100 p-8">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-3xl font-bold text-center mb-8 text-gray-800">
          PDF Template Preview
        </h1>
        
        <div className="text-center mb-6">
          <p className="text-gray-600 mb-4">
            This is a preview of how the PDF template will look. 
            Use this to test the layout and styling.
          </p>
          <div className="inline-flex items-center space-x-2 bg-blue-100 text-blue-800 px-4 py-2 rounded-lg">
            <span>🔍</span>
            <span>Preview Mode - No PDF Generation</span>
          </div>
        </div>

        {isLoadingWeddingData && (
          <div className="text-center mb-6">
            <div className="inline-flex items-center space-x-2 bg-amber-100 text-amber-800 px-4 py-2 rounded-lg">
              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-amber-600"></div>
              <span>Loading wedding details...</span>
            </div>
          </div>
        )}

        {/* PDF Template Preview */}
        <div className="flex justify-center">
          <div className="shadow-2xl rounded-lg overflow-hidden">
            <PDFTemplate
              brideName={testWeddingDetails.brideName}
              groomName={testWeddingDetails.groomName}
              marriageDate={testWeddingDetails.marriageDate}
              location={testWeddingDetails.location}
              redirectUrl=''
            />
          </div>
        </div>

        {/* Debug Information */}
        <div className="mt-8 bg-white p-6 rounded-lg shadow-md">
          <h2 className="text-xl font-semibold mb-4 text-gray-800">Debug Information</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
            <div>
              <h3 className="font-medium text-gray-700 mb-2">Template Details:</h3>
              <ul className="space-y-1 text-gray-600">
                <li>• Container: 500x800px</li>
                <li>• Logo Container: 120x120px</li>
                <li>• Logo Size: 104x104px</li>
                <li>• Background: Amber gradient</li>
              </ul>
            </div>
            <div>
              <h3 className="font-medium text-gray-700 mb-2">Wedding Details:</h3>
              <ul className="space-y-1 text-gray-600">
                <li>• Bride: {testWeddingDetails.brideName}</li>
                <li>• Groom: {testWeddingDetails.groomName}</li>
                <li>• Date: {testWeddingDetails.marriageDate}</li>
                <li>• Location: {testWeddingDetails.location}</li>
              </ul>
            </div>
          </div>
        </div>

        {/* Navigation */}
        <div className="mt-8 text-center">
          <a 
            href="/success" 
            className="inline-flex items-center px-6 py-3 bg-amber-500 text-white font-medium rounded-lg hover:bg-amber-600 transition-colors"
          >
            ← Back to Success Page
          </a>
        </div>
      </div>
    </div>
  );
}
