// src/pages/JDUpload.tsx
import React, { useState, useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import { Link } from 'react-router-dom';

interface JDFormData {
  title: string;
  description: string;
  minExperience: string;
  maxExperience: string;
  skills: string;
  totalVacancy: string;
}

const JDUpload: React.FC = () => {
  const [formData, setFormData] = useState<JDFormData>({
    title: "",
    description: "",
    minExperience: "",
    maxExperience: "",
    skills: "",
    totalVacancy: "",
  });

  const [files, setFiles] = useState<File[]>([]);
  const [fileError, setFileError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'form' | 'upload'>('form');

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSave = () => {
    console.log("Save as draft:", formData);
    alert("JD saved as draft successfully!");
  };

  const handleSubmit = () => {
    console.log("Submit JD:", formData);
    alert("JD submitted successfully!");
  };

  const onDrop = useCallback((acceptedFiles: File[], rejectedFiles: any[]) => {
    if (rejectedFiles.length > 0) {
      setFileError('Please upload only Word documents (.doc or .docx)');
      return;
    }
    setFileError(null);
    setFiles(acceptedFiles);
    console.log('Files to upload:', acceptedFiles);
  }, []);

  const { getRootProps, getInputProps, isDragActive, isDragReject } = useDropzone({
    onDrop,
    accept: {
      'application/msword': ['.doc'],
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document': ['.docx']
    },
    multiple: false,
    onDropRejected: () => {
      setFileError('Please upload only Word documents (.doc or .docx)');
    }
  });

  const handleFileUpload = async () => {
    if (files.length === 0) return;

    try {
      const formData = new FormData();
      formData.append('file', files[0]);
      
      // TODO: Implement actual file upload logic
      console.log('Job Description uploaded successfully');
      alert('JD uploaded successfully!');
      setFiles([]);
    } catch (error) {
      console.error('Upload failed:', error);
      alert('Upload failed. Please try again.');
    }
  };

  return (
    <div className="p-6 bg-gray-50 dark:bg-gray-900 text-gray-900 dark:text-gray-100">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-6 gap-4">
          <div>
            <h1 className="text-2xl font-semibold">Create Job Description</h1>
            <p className="text-sm text-gray-600 dark:text-gray-400">
              Create a new job description by filling the form or uploading a document.
            </p>
          </div>

          <button
            onClick={() => setActiveTab(activeTab === 'form' ? 'upload' : 'form')}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-sm shadow-sm hover:bg-gray-50 dark:hover:bg-gray-700"
          >
            <svg
              className="w-4 h-4"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              viewBox="0 0 24 24"
            >
              <path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5m-13.5-9L12 3m0 0l4.5 4.5M12 3v13.5" />
            </svg>
            {activeTab === 'form' ? 'Upload JD File' : 'Use Form'}
          </button>
        </div>

        {/* Tab Navigation */}
        <div className="flex border-b border-gray-200 dark:border-gray-700 mb-6">
          <button
            onClick={() => setActiveTab('form')}
            className={`px-4 py-2 font-medium text-sm border-b-2 transition-colors ${
              activeTab === 'form'
                ? 'border-blue-500 text-blue-600 dark:text-blue-400'
                : 'border-transparent text-gray-500 hover:text-gray-700 dark:hover:text-gray-300'
            }`}
          >
            Create via Form
          </button>
          <button
            onClick={() => setActiveTab('upload')}
            className={`px-4 py-2 font-medium text-sm border-b-2 transition-colors ${
              activeTab === 'upload'
                ? 'border-blue-500 text-blue-600 dark:text-blue-400'
                : 'border-transparent text-gray-500 hover:text-gray-700 dark:hover:text-gray-300'
            }`}
          >
            Upload Document
          </button>
        </div>

        {/* Form Tab */}
        {activeTab === 'form' && (
          <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 shadow-sm p-6">
            <div className="space-y-6">
              {/* Title */}
              <div>
                <label htmlFor="title" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Job Title *
                </label>
                <input
                  type="text"
                  id="title"
                  name="title"
                  value={formData.title}
                  onChange={handleChange}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white"
                  placeholder="Enter job title"
                  required
                />
              </div>

              {/* Description */}
              <div>
                <label htmlFor="description" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Job Description *
                </label>
                <textarea
                  id="description"
                  name="description"
                  value={formData.description}
                  onChange={handleChange}
                  rows={4}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white"
                  placeholder="Enter job description"
                  required
                />
              </div>

              {/* Experience */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="minExperience" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Minimum Experience (years) *
                  </label>
                  <input
                    type="number"
                    id="minExperience"
                    name="minExperience"
                    value={formData.minExperience}
                    onChange={handleChange}
                    min="0"
                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white"
                    placeholder="0"
                    required
                  />
                </div>
                <div>
                  <label htmlFor="maxExperience" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Maximum Experience (years) *
                  </label>
                  <input
                    type="number"
                    id="maxExperience"
                    name="maxExperience"
                    value={formData.maxExperience}
                    onChange={handleChange}
                    min="0"
                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white"
                    placeholder="10"
                    required
                  />
                </div>
              </div>

              {/* Skills */}
              <div>
                <label htmlFor="skills" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Required Skills *
                </label>
                <input
                  type="text"
                  id="skills"
                  name="skills"
                  value={formData.skills}
                  onChange={handleChange}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white"
                  placeholder="Enter required skills (comma separated)"
                  required
                />
              </div>

              {/* Total Vacancy */}
              <div>
                <label htmlFor="totalVacancy" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Total Vacancy *
                </label>
                <input
                  type="number"
                  id="totalVacancy"
                  name="totalVacancy"
                  value={formData.totalVacancy}
                  onChange={handleChange}
                  min="1"
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white"
                  placeholder="Enter number of vacancies"
                  required
                />
              </div>

              {/* Buttons */}
              <div className="flex gap-3 pt-4">
                <button
                  type="button"
                  onClick={handleSave}
                  className="px-6 py-2 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm text-sm font-medium text-gray-700 dark:text-gray-300 bg-white dark:bg-gray-700 hover:bg-gray-50 dark:hover:bg-gray-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                >
                  Save as Draft
                </button>
                <button
                  type="button"
                  onClick={handleSubmit}
                  className="px-6 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                >
                  Submit
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Upload Tab */}
        {activeTab === 'upload' && (
          <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 shadow-sm p-6">
            <div
              {...getRootProps()}
              className={`border-2 border-dashed rounded-lg p-8 text-center cursor-pointer transition-colors ${
                isDragActive && !isDragReject 
                  ? "border-blue-500 bg-blue-50 dark:bg-blue-900/20" 
                  : "border-gray-300 dark:border-gray-600"
              } ${
                isDragReject 
                  ? "border-red-500 bg-red-50 dark:bg-red-900/20" 
                  : ""
              } hover:border-blue-500 hover:bg-blue-50 dark:hover:bg-blue-900/20`}
            >
              <input {...getInputProps()} />
              {files.length > 0 ? (
                <div className="space-y-2">
                  <p className="text-sm font-medium text-gray-900 dark:text-gray-100">Selected file:</p>
                  <p className="text-sm text-gray-600 dark:text-gray-300">{files[0].name}</p>
                  <p className="text-xs text-gray-500 dark:text-gray-400">Click to select a different file</p>
                </div>
              ) : (
                <div className="space-y-2">
                  <svg
                    className="mx-auto h-12 w-12 text-gray-400"
                    stroke="currentColor"
                    fill="none"
                    viewBox="0 0 48 48"
                  >
                    <path
                      d="M28 8H12a4 4 0 00-4 4v20m32-12v8m0 0v8a4 4 0 01-4 4H12a4 4 0 01-4-4v-4m32-4l-3.172-3.172a4 4 0 00-5.656 0L28 28M8 32l9.172-9.172a4 4 0 015.656 0L28 28m0 0l4 4m4-24h8m-4-4v8m-12 4h.02"
                      strokeWidth={2}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                  <p className="text-sm text-gray-900 dark:text-gray-100">
                    {isDragActive
                      ? "Drop your file here"
                      : "Drag & drop your Job Description, or click to select"}
                  </p>
                  <p className="text-xs text-gray-500 dark:text-gray-400">
                    Supports DOC, DOCX only (Max 10MB)
                  </p>
                  {fileError && (
                    <p className="text-sm text-red-500 mt-2">{fileError}</p>
                  )}
                </div>
              )}
            </div>

            {files.length > 0 && (
              <div className="flex justify-end mt-6">
                <button
                  onClick={handleFileUpload}
                  className="px-6 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                >
                  Upload JD
                </button>
                </div>
            )}
          </div>
        )}
      </div>
    {/* <footer className='flex justify-center'>© {new Date().getFullYear()} UB Technology Innovations, Inc.</footer>            */}
    </div>
    
  );
};

export default JDUpload;