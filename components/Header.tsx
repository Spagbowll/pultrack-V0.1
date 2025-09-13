'use client';
import Link from 'next/link';
import { useState } from 'react';

export default function Header() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 w-full border-b border-gray-700 bg-gray-900/95 backdrop-blur supports-[backdrop-filter]:bg-gray-900/60">
      <div className="container mx-auto flex h-16 items-center justify-between px-4">
        {/* Logo */}
        <Link href="/" className="flex items-center space-x-2">
          <div className="text-2xl">⚡</div>
          <span className="text-xl font-bold bg-gradient-to-r from-primary-400 to-green-400 bg-clip-text text-transparent">
            PulseRanking
          </span>
        </Link>

        {/* Desktop Navigation */}
        <nav className="hidden md:flex items-center space-x-6">
          <Link href="/" className="text-sm font-medium text-primary-400 hover:text-primary-300 transition-colors">
            Home
          </Link>
          <Link href="/tokens" className="text-sm font-medium text-gray-300 hover:text-white transition-colors">
            All Tokens
          </Link>
          <Link href="/categories" className="text-sm font-medium text-gray-300 hover:text-white transition-colors">
            Categories
          </Link>
          <Link href="/exchanges" className="text-sm font-medium text-gray-300 hover:text-white transition-colors">
            Exchanges
          </Link>
        </nav>

        {/* Right Side */}
        <div className="flex items-center space-x-4">
          <button className="text-gray-400 hover:text-white transition-colors">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
          </button>
          <button className="btn-primary">
            Sign In
          </button>
          
          {/* Mobile menu button */}
          <button 
            className="md:hidden text-gray-300"
            onClick={() => setIsMenuOpen(!isMenuOpen)}
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
            </svg>
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      {isMenuOpen && (
        <div className="md:hidden border-t border-gray-700 bg-gray-900">
          <nav className="container mx-auto px-4 py-4 space-y-2">
            <Link href="/" className="block py-2 text-primary-400 font-medium">Home</Link>
            <Link href="/tokens" className="block py-2 text-gray-300 hover:text-white">All Tokens</Link>
            <Link href="/categories" className="block py-2 text-gray-300 hover:text-white">Categories</Link>
            <Link href="/exchanges" className="block py-2 text-gray-300 hover:text-white">Exchanges</Link>
          </nav>
        </div>
      )}
    </header>
  );
}