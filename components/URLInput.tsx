
import React from 'react';

interface URLInputProps {
  value: string;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onSubmit: () => void;
  isLoading: boolean;
}

export const URLInput: React.FC<URLInputProps> = ({ value, onChange, onSubmit, isLoading }) => {
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit();
  };

  return (
    <form onSubmit={handleSubmit}>
      <label htmlFor="url-input" className="block text-sm font-medium text-slate-300 mb-2">
        APK Download Link
      </label>
      <div className="flex flex-col sm:flex-row gap-2">
        <input
          id="url-input"
          type="url"
          value={value}
          onChange={onChange}
          placeholder="https://example.com/app.apk"
          disabled={isLoading}
          className="flex-grow w-full px-4 py-3 bg-black/30 border-2 border-purple-800/50 rounded-md focus:ring-2 focus:ring-fuchsia-500 focus:border-fuchsia-500 transition-all duration-200 placeholder-slate-500 disabled:opacity-50"
        />
        <button
          type="submit"
          disabled={isLoading}
          className="px-6 py-3 font-semibold text-white bg-fuchsia-600 rounded-md hover:bg-fuchsia-500 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-[#0d051c] focus:ring-fuchsia-500 transition-all duration-200 disabled:bg-slate-700 disabled:cursor-not-allowed flex items-center justify-center"
        >
          {isLoading ? (
            <>
              <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
              Analyzing...
            </>
          ) : 'Analyze Link'}
        </button>
      </div>
    </form>
  );
};