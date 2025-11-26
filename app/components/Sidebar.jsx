import Link from "next/link";
import SideItem from "./SideItem";
import CalendarIcon from "./CalendarIcon";

function Sidebar({ isOpen, setIsOpen }) {
  return (
    <aside
      className={`transition-all fixed top-0 bg-black border-r-1 border-neutral-800 w-60 h-full  ${
        isOpen ? "left-0" : "left-[-500px]"
      } p-2`}
    >
      <div>Memo Learn</div>
      <ul className="mt-2">
        <SideItem value={"Home"} href={"/"} />
        <Link
          href="/dashboard/attendance"
          className="flex items-center gap-2 p-2 hover:bg-neutral-800 rounded"
        >
          <CalendarIcon className="w-5 h-5" />
          <span>Attendance</span>
        </Link>
      </ul>
      <button onClick={() => setIsOpen(!isOpen)}>Click</button>
    </aside>
  );
}

export default Sidebar;
