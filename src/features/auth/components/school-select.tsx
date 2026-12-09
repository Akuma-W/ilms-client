'use client';

import { Button } from '@/components/ui/button';
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
} from '@/components/ui/command';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { cn } from '@/lib/utils';
import { School } from '@/types/school';
import { Check, SchoolIcon } from 'lucide-react';
import { useState } from 'react';

interface SchoolSelectProps {
  schools?: School[];
  isLoading: boolean;
  value?: string;
  onChange: (value: string) => void;
  error?: string;
}

export function SchoolSelect({
  schools = [],
  isLoading,
  value,
  onChange,
  error,
}: SchoolSelectProps) {
  const [open, setOpen] = useState(false);

  const selectedSchool = schools?.find((s) => s.id === value);

  return (
    <div id="schoolId" className="relative w-full min-w-0">
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <Button
            variant="outline"
            role="combobox"
            aria-expanded={open}
            className="w-full justify-start h-10 pl-9 pr-3 relative bg-background border-border text-foreground hover:bg-accent hover:text-accent-foreground rounded-xl shadow-xs min-w-0 max-w-full overflow-hidden"
          >
            <SchoolIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground shrink-0" />
            <span className="pl-6 font-normal text-xs sm:text-sm truncate block w-full text-left min-w-0">
              {selectedSchool
                ? `(${selectedSchool.shortname}) ${selectedSchool.name}`
                : 'Chọn trường học'}
            </span>
          </Button>
        </PopoverTrigger>

        {/* Full width dropdown content on expansion to easily read long university names */}
        <PopoverContent
          align="start"
          className="w-[calc(100vw-2.5rem)] sm:w-115 md:w-125 max-w-[94vw] p-0 bg-popover border-border text-popover-foreground shadow-2xl rounded-2xl z-50"
        >
          <Command className="bg-popover text-popover-foreground">
            <CommandInput
              placeholder="Tìm kiếm theo tên hoặc mã viết tắt của trường..."
              className="text-foreground placeholder:text-muted-foreground text-xs sm:text-sm h-11"
            />
            <CommandEmpty className="py-5 text-center text-xs text-muted-foreground">
              {isLoading ? 'Đang tải danh sách...' : 'Không tìm thấy trường phù hợp'}
            </CommandEmpty>
            <CommandGroup className="max-h-72 overflow-auto p-1.5">
              {schools.map((school) => (
                <CommandItem
                  key={school.id}
                  value={`${school.name} ${school.shortname}`}
                  className="cursor-pointer py-2.5 px-3 text-foreground hover:bg-accent focus:bg-accent aria-selected:bg-indigo-50/80 dark:aria-selected:bg-indigo-950/60 aria-selected:text-indigo-700 dark:aria-selected:text-indigo-300 rounded-xl text-xs sm:text-sm transition-colors"
                  onSelect={() => {
                    onChange(school.id);
                    setOpen(false);
                  }}
                >
                  <Check
                    className={cn(
                      'mr-2.5 h-4 w-4 text-indigo-600 dark:text-indigo-400 shrink-0',
                      value === school.id ? 'opacity-100' : 'opacity-0',
                    )}
                  />
                  <div className="flex items-center gap-2.5 min-w-0 w-full">
                    <span className="font-mono text-indigo-600 dark:text-indigo-300 font-bold shrink-0 bg-indigo-50/80 dark:bg-indigo-950/60 px-2 py-0.5 rounded-md border border-indigo-100 dark:border-indigo-800/60 text-xs">
                      {school.shortname}
                    </span>
                    <span className="truncate text-foreground font-medium">{school.name}</span>
                  </div>
                </CommandItem>
              ))}
            </CommandGroup>
          </Command>
        </PopoverContent>
      </Popover>

      {error && <p className="text-xs text-rose-500 font-medium mt-1">{error}</p>}
    </div>
  );
}
