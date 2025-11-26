import Container from "../components/Container";
import DashboardCard from "../components/DashboardCard";
import Header from "../components/Header";
import Select from "../components/Select";
import SelectItem from "../components/SelectItem";
import Table from "../components/Table/Table";
// import Footer from "../components/Footer";

export default function Page() {
  return (
    <div className="h-screen">
      <Header />
      <main>
        <Container>
          <p className="text-4xl mb-4">Welcome, Admin</p>
          <p>
            Welcome to your dashboard! Here you can find an overview of your
            activities and statistics.
          </p>

          <div className="mt-10 flex flex-wrap justify-center gap-1.5">
            <DashboardCard href={"dashboard/users"} />
            <DashboardCard href={"dashboard/users"} />
            <DashboardCard href={"dashboard/users"} />
          </div>

          <div className="mt-8">
            <p>Quick Actions</p>
            <div className="mt-10 flex flex-wrap justify-center gap-1.5">
              <DashboardCard href={"dashboard/users"} />
              <DashboardCard href={"dashboard/users"} />
              <DashboardCard href={"dashboard/users"} />
            </div>

            <p>Recently Students</p>
            <div className="mt-10 flex flex-wrap justify-center gap-1.5">
              <DashboardCard href={"dashboard/users"} />
              <DashboardCard href={"dashboard/users"} />
              <DashboardCard href={"dashboard/users"} />
            </div>

            <p>Recently Courses</p>
            <div className="mt-10 flex flex-wrap justify-center gap-1.5">
              <DashboardCard href={"dashboard/users"} />
              <DashboardCard href={"dashboard/users"} />
              <DashboardCard href={"dashboard/users"} />
            </div>
          </div>
        </Container>
      </main>
      {/* <Footer /> */}
    </div>
  );
}
