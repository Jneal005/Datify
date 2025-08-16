export function DataViewLogo({ className }: { className?: string }) {
  return (
    <div className={className}>
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 256 256"
        className="h-full w-full"
      >
        <rect width="256" height="256" fill="none"></rect>
        <path
          d="M32,168H224a0,0,0,0,1,0,0V200a8,8,0,0,1-8,8H40a8,8,0,0,1-8-8V168A0,0,0,0,1,32,168Z"
          fill="currentColor"
          className="opacity-40"
        ></path>
        <path
          d="M32,88H224a0,0,0,0,1,0,0v92a8,8,0,0,1-8,8H40a8,8,0,0,1-8-8V88A0,0,0,0,1,32,88Z"
          fill="currentColor"
          className="opacity-60"
        ></path>
        <path
          d="M32,48H224a0,0,0,0,1,0,0v72a8,8,0,0,1-8,8H40a8,8,0,0,1-8-8V48A0,0,0,0,1,32,48Z"
          fill="currentColor"
        ></path>
      </svg>
    </div>
  )
}
