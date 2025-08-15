import NavBar from "@/components/tmp/navBar";
import SideBar from "@/components/tmp/sideBar";

export default function Layout({ children }) {
  return (
    <>
      <SideBar/>
      <NavBar/>
        <main className="page">
          {children}
        </main>  
    </>
  )
}