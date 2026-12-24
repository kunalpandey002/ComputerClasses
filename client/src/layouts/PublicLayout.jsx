
import { Outlet } from "react-router-dom";

import Navbar from "../components/navbar/Navbar";
import Footer from "../components/navbar/Footer";
import ScrollReveal from "../components/common/ScrollReveal";

import "../styles/ScrollReveal.css";

function PublicLayout() {
  return (
    <>
      <ScrollReveal />
      <Navbar />
      <Outlet />
      <Footer />
    </>
  );
}

export default PublicLayout;
