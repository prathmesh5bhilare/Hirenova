import React from "react";
import { Navbar, Container } from "react-bootstrap";
// import { BsSearch } from "react-icons/bs";

function Header() {
  return (
    <div className="App">
      <Navbar collapseOnSelect expand="lg" bg="light" variant="light">
        <Container>
          <Navbar.Brand className=" text-primary font-italic " href="/login">
            {/* <i className="bi bi-search"></i> */}
            <img src="/hirenova-wordmark.png" alt="HireNova" width="144" height="40" style={{display:"block",width:"clamp(104px, 12vw, 144px)",height:"auto",objectFit:"contain",background:"white",borderRadius:4}} />
          </Navbar.Brand>
          <Navbar.Toggle
          // aria-controls="responsive-navbar-nav"
          />
          {/* <Navbar.Collapse
          //  id="responsive-navbar-nav"
          >
            <Nav
              // style={{ marginLeft: "1000px" }}
              className="me-auto"
            >
              <Nav.Link href="#home">
                <Button variant="primary">Home</Button>
              </Nav.Link>

              <Nav.Link href="Login">
                <Link to="Login">
                  <Button variant="primary">LOGIN</Button>
                </Link>
              </Nav.Link>
              <Nav.Link href="Register">
                <Link to="Register">
                  <Button variant="primary">Register</Button>
                </Link>
              </Nav.Link>
            </Nav>
          </Navbar.Collapse> */}
        </Container>
      </Navbar>
      {/* <h3 className="m-5 font-italic"> Find the Job that fits for you</h3> */}
    </div>
  );
}

export default Header;
