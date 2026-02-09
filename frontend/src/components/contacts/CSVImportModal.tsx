import React, { useState, useRef } from 'react';
import { Upload, FileText, CheckCircle, XCircle, AlertCircle, Download, Loader2 } from 'lucide-react';
import { useMutation, useQueryClient } from 'react-query';
import { importContacts, ImportContactsResponse } from '../../services/contactApi';

interface ImportResult extends ImportContactsResponse {
    imported: number;
    skipped: number;
    errors: any[]; // Changed to any[] to match the backend structure if needed
    total_processed: number;
}

const CSVImportModal: React.FC<{ isOpen: boolean; onClose: () => void }> = ({ isOpen, onClose }) => {
    const [file, setFile] = useState<File | null>(null);
    const [skipDuplicates, setSkipDuplicates] = useState(true);
    const [dragActive, setDragActive] = useState(false);
    const [result, setResult] = useState<ImportResult | null>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);
    const queryClient = useQueryClient();

    const importMutation = useMutation({
        mutationFn: async (selectedFile: File) => {
            return await importContacts(selectedFile, skipDuplicates);
        },
        onSuccess: (data: any) => {
            setResult(data as ImportResult);
            queryClient.invalidateQueries({ queryKey: ['contacts'] });
        },
        onError: (error: any) => {
            console.error('Import failed:', error);
            const errorMessage = error.response?.data?.detail || 'Failed to upload CSV file';
            // Assuming toast is available globally or we use alert for now if no toast imported
            alert(`Import Error: ${errorMessage}`);
        },
    });

    const handleDrag = (e: React.DragEvent) => {
        e.preventDefault();
        e.stopPropagation();
        if (e.type === 'dragenter' || e.type === 'dragover') {
            setDragActive(true);
        } else if (e.type === 'dragleave') {
            setDragActive(false);
        }
    };

    const handleDrop = (e: React.DragEvent) => {
        e.preventDefault();
        e.stopPropagation();
        setDragActive(false);

        if (e.dataTransfer.files && e.dataTransfer.files[0]) {
            handleFileSelect(e.dataTransfer.files[0]);
        }
    };

    const handleFileSelect = (selectedFile: File) => {
        if (!selectedFile.name.endsWith('.csv')) {
            alert('Please select a CSV file');
            return;
        }
        setFile(selectedFile);
        setResult(null);
    };

    const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            handleFileSelect(e.target.files[0]);
        }
    };

    const handleImport = () => {
        if (!file) return;
        importMutation.mutate(file);
    };

    const downloadTemplate = () => {
        const template = 'nom,prenom,numero_telephone,email,segment,zone_geographique,type_client\nDoe,John,+212612345678,john@example.com,Premium,Casablanca,VIP\nSmith,Jane,+212698765432,jane@example.com,Standard,Rabat,Regular';
        const blob = new Blob([template], { type: 'text/csv' });
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'contacts_template.csv';
        a.click();
    };

    const resetForm = () => {
        setFile(null);
        setResult(null);
        if (fileInputRef.current) {
            fileInputRef.current.value = '';
        }
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
            <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
                {/* Header */}
                <div className="p-6 border-b border-gray-100 dark:border-gray-700">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                            <div className="w-12 h-12 rounded-xl bg-gradient-to-tr from-primary-500 to-indigo-600 flex items-center justify-center shadow-lg shadow-primary-500/30">
                                <Upload className="h-6 w-6 text-white" />
                            </div>
                            <div>
                                <h2 className="text-2xl font-display font-bold text-gray-900 dark:text-white">Import Contacts</h2>
                                <p className="text-sm text-gray-500 dark:text-gray-400">Upload CSV file to bulk import contacts</p>
                            </div>
                        </div>
                        <button
                            onClick={onClose}
                            className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
                        >
                            <XCircle className="h-6 w-6 text-gray-400" />
                        </button>
                    </div>
                </div>

                {/* Content */}
                <div className="p-6 space-y-6">
                    {/* Download Template */}
                    <div className="bg-primary-50 dark:bg-primary-900/20 p-4 rounded-xl border border-primary-200 dark:border-primary-800">
                        <div className="flex items-start justify-between">
                            <div className="flex-1">
                                <h3 className="font-semibold text-gray-900 dark:text-white mb-1">Need a template?</h3>
                                <p className="text-sm text-gray-600 dark:text-gray-400">
                                    Download our CSV template with the correct format and example data
                                </p>
                            </div>
                            <button
                                onClick={downloadTemplate}
                                className="flex items-center gap-2 px-4 py-2 bg-white dark:bg-gray-700 rounded-lg hover:shadow-md transition-all text-sm font-medium text-primary-600 dark:text-primary-400"
                            >
                                <Download className="h-4 w-4" />
                                Download Template
                            </button>
                        </div>
                    </div>

                    {/* File Upload Area */}
                    {!result && (
                        <>
                            <div
                                onDragEnter={handleDrag}
                                onDragLeave={handleDrag}
                                onDragOver={handleDrag}
                                onDrop={handleDrop}
                                className={`border-2 border-dashed rounded-xl p-8 text-center transition-all ${dragActive
                                    ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/20'
                                    : 'border-gray-300 dark:border-gray-600 hover:border-primary-400'
                                    }`}
                            >
                                <input
                                    ref={fileInputRef}
                                    type="file"
                                    accept=".csv"
                                    onChange={handleFileInput}
                                    className="hidden"
                                />

                                {file ? (
                                    <div className="space-y-4">
                                        <div className="w-16 h-16 mx-auto rounded-full bg-green-100 dark:bg-green-900/30 flex items-center justify-center">
                                            <FileText className="h-8 w-8 text-green-600 dark:text-green-400" />
                                        </div>
                                        <div>
                                            <p className="font-semibold text-gray-900 dark:text-white">{file.name}</p>
                                            <p className="text-sm text-gray-500">{(file.size / 1024).toFixed(2)} KB</p>
                                        </div>
                                        <button
                                            onClick={() => fileInputRef.current?.click()}
                                            className="text-sm text-primary-600 dark:text-primary-400 hover:underline"
                                        >
                                            Choose different file
                                        </button>
                                    </div>
                                ) : (
                                    <div className="space-y-4">
                                        <div className="w-16 h-16 mx-auto rounded-full bg-gray-100 dark:bg-gray-700 flex items-center justify-center">
                                            <Upload className="h-8 w-8 text-gray-400" />
                                        </div>
                                        <div>
                                            <p className="font-semibold text-gray-900 dark:text-white mb-1">
                                                Drag and drop your CSV file here
                                            </p>
                                            <p className="text-sm text-gray-500">or</p>
                                        </div>
                                        <button
                                            onClick={() => fileInputRef.current?.click()}
                                            className="px-6 py-2 bg-primary-600 hover:bg-primary-700 text-white rounded-lg font-medium transition-colors"
                                        >
                                            Browse Files
                                        </button>
                                    </div>
                                )}
                            </div>

                            {/* Options */}
                            <div className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-700/50 rounded-xl">
                                <div>
                                    <p className="font-semibold text-gray-900 dark:text-white">Skip Duplicates</p>
                                    <p className="text-sm text-gray-500 dark:text-gray-400">
                                        Skip contacts with existing phone numbers
                                    </p>
                                </div>
                                <label className="relative inline-flex items-center cursor-pointer">
                                    <input
                                        type="checkbox"
                                        checked={skipDuplicates}
                                        onChange={(e) => setSkipDuplicates(e.target.checked)}
                                        className="sr-only peer"
                                    />
                                    <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-primary-300 dark:peer-focus:ring-primary-800 rounded-full peer dark:bg-gray-600 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all dark:border-gray-600 peer-checked:bg-primary-600"></div>
                                </label>
                            </div>
                        </>
                    )}

                    {/* Results */}
                    {result && (
                        <div className="space-y-4">
                            <div className="grid grid-cols-2 gap-4">
                                <div className="p-4 bg-green-50 dark:bg-green-900/20 rounded-xl border border-green-200 dark:border-green-800">
                                    <div className="flex items-center gap-2 mb-2">
                                        <CheckCircle className="h-5 w-5 text-green-600 dark:text-green-400" />
                                        <span className="font-semibold text-green-900 dark:text-green-100">Imported</span>
                                    </div>
                                    <p className="text-3xl font-display font-bold text-green-600 dark:text-green-400">{result.imported}</p>
                                </div>

                                <div className="p-4 bg-yellow-50 dark:bg-yellow-900/20 rounded-xl border border-yellow-200 dark:border-yellow-800">
                                    <div className="flex items-center gap-2 mb-2">
                                        <AlertCircle className="h-5 w-5 text-yellow-600 dark:text-yellow-400" />
                                        <span className="font-semibold text-yellow-900 dark:text-yellow-100">Skipped</span>
                                    </div>
                                    <p className="text-3xl font-display font-bold text-yellow-600 dark:text-yellow-400">{result.skipped}</p>
                                </div>
                            </div>

                            {result.errors.length > 0 && (
                                <div className="p-4 bg-red-50 dark:bg-red-900/20 rounded-xl border border-red-200 dark:border-red-800 max-h-60 overflow-y-auto">
                                    <div className="flex items-center gap-2 mb-3">
                                        <XCircle className="h-5 w-5 text-red-600 dark:text-red-400" />
                                        <span className="font-semibold text-red-900 dark:text-red-100">Errors ({result.errors.length})</span>
                                    </div>
                                    <ul className="space-y-1 text-sm text-red-700 dark:text-red-300">
                                        {result.errors.map((error, idx) => (
                                            <li key={idx} className="flex items-start gap-2">
                                                <span className="text-red-400">•</span>
                                                <span>{error}</span>
                                            </li>
                                        ))}
                                    </ul>
                                </div>
                            )}

                            <button
                                onClick={resetForm}
                                className="w-full py-3 bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 rounded-xl font-medium transition-colors"
                            >
                                Import Another File
                            </button>
                        </div>
                    )}
                </div>

                {/* Footer */}
                {!result && (
                    <div className="p-6 border-t border-gray-100 dark:border-gray-700 flex gap-3">
                        <button
                            onClick={onClose}
                            className="flex-1 py-3 px-4 bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 rounded-xl font-medium transition-colors"
                        >
                            Cancel
                        </button>
                        <button
                            onClick={handleImport}
                            disabled={!file || importMutation.isLoading}
                            className="flex-1 py-3 px-4 bg-primary-600 hover:bg-primary-700 disabled:bg-gray-300 dark:disabled:bg-gray-600 text-white rounded-xl font-medium transition-colors flex items-center justify-center gap-2"
                        >
                            {importMutation.isLoading ? (
                                <>
                                    <Loader2 className="h-5 w-5 animate-spin" />
                                    Importing...
                                </>
                            ) : (
                                <>
                                    <Upload className="h-5 w-5" />
                                    Import Contacts
                                </>
                            )}
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
};

export default CSVImportModal;
