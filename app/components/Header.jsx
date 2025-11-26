"use client"
import Container from "./Container";
import { useState } from "react";
import Sidebar from "./Sidebar";

export default function Header() {
  const [isOpen, setIsOpen] = useState();
    return (
        <header className="bg-[var(--background)]  border-b-1 border-b-neutral-800 p-4 mb-2">
            <Container>
                <p>Header</p>
                <button onClick={() => setIsOpen(!isOpen)}>Click</button>
            </Container>
            <Sidebar isOpen={isOpen} setIsOpen={setIsOpen}/>
        </header>
    )
}