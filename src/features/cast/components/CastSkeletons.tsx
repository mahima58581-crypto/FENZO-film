import React from 'react';

export const CastExplorerSkeleton: React.FC = () => {
  return (
    <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10 py-10 space-y-10" aria-busy="true">
      <div className="rounded-3xl bg-[#191D1F]/80 p-6 sm:p-10 space-y-4">
        <div className="fenzo-skeleton h-4 w-44 rounded-md" />
        <div className="fenzo-skeleton h-10 w-3/4 max-w-xl rounded-xl" />
        <div className="fenzo-skeleton h-4 w-2/3 max-w-lg rounded-md" />
        <div className="fenzo-skeleton h-12 w-full rounded-2xl mt-4" />
      </div>

      {[0, 1].map((row) => (
        <div key={row} className="space-y-4">
          <div className="fenzo-skeleton h-6 w-48 rounded-lg" />
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
            {[0, 1, 2, 3, 4].map((card) => (
              <div key={card} className="rounded-2xl bg-[#202426] p-3 space-y-3">
                <div className="fenzo-skeleton aspect-[3/4] w-full rounded-xl" />
                <div className="fenzo-skeleton h-4 w-3/4 rounded-md" />
                <div className="fenzo-skeleton h-8 w-full rounded-xl" />
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
};

export const PersonProfileSkeleton: React.FC = () => {
  return (
    <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10 py-10 space-y-10" aria-busy="true">
      <div className="rounded-3xl bg-[#191D1F] p-6 sm:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        <div className="lg:col-span-4">
          <div className="fenzo-skeleton aspect-[3/4] max-w-[320px] rounded-2xl" />
        </div>
        <div className="lg:col-span-8 space-y-4">
          <div className="fenzo-skeleton h-4 w-36 rounded-md" />
          <div className="fenzo-skeleton h-12 w-3/4 rounded-xl" />
          <div className="fenzo-skeleton h-4 w-full rounded-md" />
          <div className="fenzo-skeleton h-4 w-5/6 rounded-md" />
          <div className="flex gap-3 pt-2">
            <div className="fenzo-skeleton h-11 w-36 rounded-xl" />
            <div className="fenzo-skeleton h-11 w-28 rounded-xl" />
          </div>
        </div>
      </div>
    </div>
  );
};
