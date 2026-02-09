import React from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

interface PaginationProps {
  currentPage: number;
  totalItems: number;
  pageSize: number;
  onPageChange: (page: number) => void;
  isLoading?: boolean;
}

const Pagination: React.FC<PaginationProps> = ({
  currentPage,
  totalItems,
  pageSize,
  onPageChange,
  isLoading = false,
}) => {
  const totalPages = Math.ceil(totalItems / pageSize);
  const startItem = currentPage * pageSize + 1;
  const endItem = Math.min((currentPage + 1) * pageSize, totalItems);

  const canGoPrevious = currentPage > 0;
  const canGoNext = currentPage < totalPages - 1;

  return (
    <div className="pagination-container">
      <div className="pagination-content">
        {/* Results info */}
        <div className="pagination-info">
          <p className="text-sm text-gray-700 dark:text-gray-300">
            {totalItems > 0 ? (
              <>
                Affichage de <span className="font-semibold text-gray-900 dark:text-white">{startItem}</span> à{' '}
                <span className="font-semibold text-gray-900 dark:text-white">{endItem}</span> sur{' '}
                <span className="font-semibold text-gray-900 dark:text-white">{totalItems}</span> résultats
              </>
            ) : (
              <span>Aucun résultat trouvé</span>
            )}
          </p>
        </div>

        {/* Navigation buttons */}
        <div className="pagination-nav">
          <button
            onClick={() => onPageChange(currentPage - 1)}
            disabled={!canGoPrevious || isLoading}
            className={`
              inline-flex items-center justify-center px-3 py-2 text-sm font-medium rounded-lg transition-colors
              ${canGoPrevious && !isLoading
                ? 'bg-white dark:bg-gray-700 text-gray-700 dark:text-gray-300 border border-gray-300 dark:border-gray-600 hover:bg-gray-50 dark:hover:bg-gray-600 hover:border-gray-400 dark:hover:border-gray-500'
                : 'bg-gray-100 dark:bg-gray-800 text-gray-400 dark:text-gray-600 border border-gray-200 dark:border-gray-700 cursor-not-allowed'
              }
            `}
            aria-label="Page précédente"
          >
            <ChevronLeft className="h-4 w-4 mr-1" />
            <span className="hidden sm:inline">Précédent</span>
          </button>

          <div className="flex items-center gap-1">
            {/* Page numbers */}
            {totalPages <= 7 ? (
              // Show all pages if 7 or fewer
              Array.from({ length: totalPages }, (_, i) => (
                <button
                  key={i}
                  onClick={() => onPageChange(i)}
                  disabled={isLoading}
                  className={`
                    min-w-[2.5rem] px-3 py-2 text-sm font-medium rounded-lg transition-all duration-200
                    ${currentPage === i
                      ? 'bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700 text-white shadow-md'
                      : 'bg-white dark:bg-gray-700 text-gray-700 dark:text-gray-300 border border-gray-200 dark:border-gray-600 hover:bg-gray-50 dark:hover:bg-gray-600 hover:border-indigo-300'
                    }
                    ${isLoading ? 'opacity-50 cursor-not-allowed' : ''}
                  `}
                  aria-label={`Page ${i + 1}`}
                  aria-current={currentPage === i ? 'page' : undefined}
                >
                  {i + 1}
                </button>
              ))
            ) : (
              // Show ellipsis for many pages
              <>
                {currentPage < 3 ? (
                  <>
                    {[0, 1, 2, 3].map((i) => (
                      <button
                        key={i}
                        onClick={() => onPageChange(i)}
                        disabled={isLoading}
                        className={`
                        min-w-[2.5rem] px-3 py-2 text-sm font-medium rounded-lg transition-all duration-200
                        ${currentPage === i
                            ? 'bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700 text-white shadow-md'
                            : 'bg-white dark:bg-gray-700 text-gray-700 dark:text-gray-300 border border-gray-200 dark:border-gray-600 hover:bg-gray-50 dark:hover:bg-gray-600 hover:border-indigo-300'
                          }
                      `}
                        aria-label={`Page ${i + 1}`}
                        aria-current={currentPage === i ? 'page' : undefined}
                      >
                        {i + 1}
                      </button>
                    ))}
                    <span className="px-2 py-2 text-gray-400 dark:text-gray-500 select-none">...</span>
                    <button
                      onClick={() => onPageChange(totalPages - 1)}
                      disabled={isLoading}
                      className="min-w-[2.5rem] px-3 py-2 text-sm font-medium rounded-lg transition-all duration-200 bg-white dark:bg-gray-700 text-gray-700 dark:text-gray-300 border border-gray-200 dark:border-gray-600 hover:bg-gray-50 dark:hover:bg-gray-600 hover:border-indigo-300"
                      aria-label={`Page ${totalPages}`}
                    >
                      {totalPages}
                    </button>
                  </>
                ) : currentPage > totalPages - 4 ? (
                  <>
                    <button
                      onClick={() => onPageChange(0)}
                      disabled={isLoading}
                      className="min-w-[2.5rem] px-3 py-2 text-sm font-medium rounded-lg transition-all duration-200 bg-white dark:bg-gray-700 text-gray-700 dark:text-gray-300 border border-gray-200 dark:border-gray-600 hover:bg-gray-50 dark:hover:bg-gray-600 hover:border-indigo-300"
                      aria-label="Page 1"
                    >
                      1
                    </button>
                    <span className="px-2 py-2 text-gray-400 dark:text-gray-500 select-none">...</span>
                    {[totalPages - 4, totalPages - 3, totalPages - 2, totalPages - 1].map((i) => (
                      <button
                        key={i}
                        onClick={() => onPageChange(i)}
                        disabled={isLoading}
                        className={`
                        min-w-[2.5rem] px-3 py-2 text-sm font-medium rounded-lg transition-all duration-200
                        ${currentPage === i
                            ? 'bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700 text-white shadow-md'
                            : 'bg-white dark:bg-gray-700 text-gray-700 dark:text-gray-300 border border-gray-200 dark:border-gray-600 hover:bg-gray-50 dark:hover:bg-gray-600 hover:border-indigo-300'
                          }
                      `}
                        aria-label={`Page ${i + 1}`}
                        aria-current={currentPage === i ? 'page' : undefined}
                      >
                        {i + 1}
                      </button>
                    ))}
                  </>
                ) : (
                  <>
                    <button
                      onClick={() => onPageChange(0)}
                      disabled={isLoading}
                      className="min-w-[2.5rem] px-3 py-2 text-sm font-medium rounded-lg transition-all duration-200 bg-white dark:bg-gray-700 text-gray-700 dark:text-gray-300 border border-gray-200 dark:border-gray-600 hover:bg-gray-50 dark:hover:bg-gray-600 hover:border-indigo-300"
                      aria-label="Page 1"
                    >
                      1
                    </button>
                    <span className="px-2 py-2 text-gray-400 dark:text-gray-500 select-none">...</span>
                    {[currentPage - 1, currentPage, currentPage + 1].map((i) => (
                      <button
                        key={i}
                        onClick={() => onPageChange(i)}
                        disabled={isLoading}
                        className={`
                        min-w-[2.5rem] px-3 py-2 text-sm font-medium rounded-lg transition-all duration-200
                        ${currentPage === i
                            ? 'bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700 text-white shadow-md'
                            : 'bg-white dark:bg-gray-700 text-gray-700 dark:text-gray-300 border border-gray-200 dark:border-gray-600 hover:bg-gray-50 dark:hover:bg-gray-600 hover:border-indigo-300'
                          }
                      `}
                        aria-label={`Page ${i + 1}`}
                        aria-current={currentPage === i ? 'page' : undefined}
                      >
                        {i + 1}
                      </button>
                    ))}
                    <span className="px-2 py-2 text-gray-400 dark:text-gray-500 select-none">...</span>
                    <button
                      onClick={() => onPageChange(totalPages - 1)}
                      disabled={isLoading}
                      className="min-w-[2.5rem] px-3 py-2 text-sm font-medium rounded-lg transition-all duration-200 bg-white dark:bg-gray-700 text-gray-700 dark:text-gray-300 border border-gray-200 dark:border-gray-600 hover:bg-gray-50 dark:hover:bg-gray-600 hover:border-indigo-300"
                      aria-label={`Page ${totalPages}`}
                    >
                      {totalPages}
                    </button>
                  </>
                )}
              </>
            )}
          </div>

          <button
            onClick={() => onPageChange(currentPage + 1)}
            disabled={!canGoNext || isLoading}
            className={`
            inline-flex items-center justify-center px-3 py-2 text-sm font-medium rounded-lg transition-colors
            ${canGoNext && !isLoading
                ? 'bg-white dark:bg-gray-700 text-gray-700 dark:text-gray-300 border border-gray-300 dark:border-gray-600 hover:bg-gray-50 dark:hover:bg-gray-600 hover:border-gray-400 dark:hover:border-gray-500'
                : 'bg-gray-100 dark:bg-gray-800 text-gray-400 dark:text-gray-600 border border-gray-200 dark:border-gray-700 cursor-not-allowed'
              }
          `}
            aria-label="Page suivante"
          >
            <span className="hidden sm:inline">Suivant</span>
            <ChevronRight className="h-4 w-4 ml-1" />
          </button>
        </div>
      </div>
    </div>
  );
};

export default Pagination;
