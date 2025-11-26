import Link from "next/link";

function DashboardCard({ href, count, title}) {
  return (
    <Link
      href={href}
      className="bg-neutral-950 border-1 border-neutral-800 p-4 rounded-md flex flex-col justify-between h-28 w-1/4"
    >
      <div>
        <div className="flex justify-between items-center">
          <i className="fa-solid fa-user text-4xl"></i>
          <span className="text-2xl border-1 border-neutral-800 pt-1 pb-1 pr-2 pl-2 rounded-md">
            {count}
          </span>
        </div>
      </div>
      <p>{title}</p>
    </Link>
  );
}

export default DashboardCard;
