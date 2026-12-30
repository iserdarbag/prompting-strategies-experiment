import { cn } from '@/lib/utils'

interface ProgressProps extends React.HTMLAttributes<HTMLDivElement> {
  value?: number
  max?: number
}

export function Progress({ className, value = 0, max = 100, ...props }: ProgressProps) {
  const percentage = Math.min(Math.max((value / max) * 100, 0), 100)
  
  return (
    <div
      className={cn(
        'relative h-4 w-full overflow-hidden rounded-full bg-gray-200',
        className
      )}
      {...props}
    >
      <div
        className="h-full w-full flex-1 bg-blue-600 transition-all"
        style={{ transform: `translateX(-${100 - percentage}%)` }}
      />
    </div>
  )
}

interface StepperProps {
  steps: string[]
  currentStep: number
  className?: string
}

export function Stepper({ steps, currentStep, className }: StepperProps) {
  return (
    <div className={cn('w-full', className)}>
      <div className="flex items-center justify-between gap-1 sm:gap-2">
        {steps.map((step, index) => (
          <div key={index} className="flex items-center flex-1 min-w-0">
            <div
              className={cn(
                'flex h-6 w-6 sm:h-8 sm:w-8 items-center justify-center rounded-full text-[10px] sm:text-xs font-medium flex-shrink-0',
                index <= currentStep
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-200 text-gray-600'
              )}
            >
              {index + 1}
            </div>
            <span
              className={cn(
                'ml-1 sm:ml-2 text-[10px] sm:text-xs font-medium truncate hidden sm:inline',
                index <= currentStep ? 'text-blue-600' : 'text-gray-500'
              )}
              title={step}
            >
              {step}
            </span>
            {index < steps.length - 1 && (
              <div
                className={cn(
                  'ml-1 sm:ml-2 sm:ml-4 h-0.5 flex-1 sm:w-12 sm:flex-none',
                  index < currentStep ? 'bg-blue-600' : 'bg-gray-200'
                )}
              />
            )}
          </div>
        ))}
      </div>
    </div>
  )
}

