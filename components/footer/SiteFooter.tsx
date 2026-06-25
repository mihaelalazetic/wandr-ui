'use client';

import React from 'react';

export function SiteFooter() {
  return (
    <footer className="border-t border-white/8 bg-[#241836]">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Main footer content */}
        <div className="pt-16">
          <div className="grid gap-12 md:grid-cols-4 mb-12">
            {/* Brand */}
            <div>
              <h3 className="text-lg font-bold text-white">wandr</h3>
              <p className="mt-2 text-sm text-white/50">
                Plan personalized day-by-day itineraries for any destination.
              </p>
            </div>

            {/* Product */}
            <div>
              <h4 className="text-sm font-bold text-[#F2A7C3] uppercase tracking-wide">Product</h4>
              <ul className="mt-6 space-y-3">
                <li>
                  <a href="#" className="text-sm text-white/50 hover:text-[#F2A7C3] transition-colors duration-300">
                    Features
                  </a>
                </li>
                <li>
                  <a href="#" className="text-sm text-white/50 hover:text-[#F2A7C3] transition-colors duration-300">
                    Pricing
                  </a>
                </li>
                <li>
                  <a href="#" className="text-sm text-white/50 hover:text-[#F2A7C3] transition-colors duration-300">
                    FAQ
                  </a>
                </li>
              </ul>
            </div>

            {/* Company */}
            <div>
              <h4 className="text-sm font-bold text-[#F2A7C3] uppercase tracking-wide">Company</h4>
              <ul className="mt-6 space-y-3">
                <li>
                  <a href="#" className="text-sm text-white/50 hover:text-[#F2A7C3] transition-colors duration-300">
                    About
                  </a>
                </li>
                <li>
                  <a href="#" className="text-sm text-white/50 hover:text-[#F2A7C3] transition-colors duration-300">
                    Blog
                  </a>
                </li>
                <li>
                  <a href="#" className="text-sm text-white/50 hover:text-[#F2A7C3] transition-colors duration-300">
                    Contact
                  </a>
                </li>
              </ul>
            </div>

            {/* Legal */}
            <div>
              <h4 className="text-sm font-bold text-[#F2A7C3] uppercase tracking-wide">Legal</h4>
              <ul className="mt-6 space-y-3">
                <li>
                  <a href="#" className="text-sm text-white/50 hover:text-[#F2A7C3] transition-colors duration-300">
                    Privacy
                  </a>
                </li>
                <li>
                  <a href="#" className="text-sm text-white/50 hover:text-[#F2A7C3] transition-colors duration-300">
                    Terms
                  </a>
                </li>
                <li>
                  <a href="#" className="text-sm text-white/50 hover:text-[#F2A7C3] transition-colors duration-300">
                    Cookies
                  </a>
                </li>
              </ul>
            </div>
          </div>

          {/* Divider */}
          <div className="h-px bg-white/10"></div>
        </div>

        {/* Bottom section */}
        <div className="py-8 flex flex-col sm:flex-row items-center justify-center gap-4">
          <p className="text-sm text-white/40">
            &copy; {new Date().getFullYear()} wandr. All rights reserved.
          </p>
          {/* <div className="flex items-center gap-6">
            <a href="#" className="text-white/40 hover:text-[#F2A7C3] transition-colors duration-300">
              <span className="sr-only">Twitter</span>
              <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                <path d="M8.29 20c7.547 0 11.675-6.253 11.675-11.675 0-.178 0-.355-.012-.53A8.348 8.348 0 0022 5.92a8.19 8.19 0 01-2.357.646 4.118 4.118 0 001.804-2.27 8.224 8.224 0 01-2.605.996 4.107 4.107 0 00-7.033 3.743 11.65 11.65 0 01-8.457-4.287 4.106 4.106 0 001.27 5.477A4.072 4.072 0 012.8 9.713v.052a4.105 4.105 0 003.292 4.022 4.095 4.095 0 01-1.853.07 4.108 4.108 0 003.834 2.85A8.233 8.233 0 012 18.407a11.616 11.616 0 006.29 1.84" />
              </svg>
            </a>
            <a href="#" className="text-white/40 hover:text-[#F2A7C3] transition-colors duration-300">
              <span className="sr-only">Instagram</span>
              <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.28-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.28.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838a6.162 6.162 0 100 12.324 6.162 6.162 0 000-12.324zm0 10.162a4 4 0 110-8 4 4 0 010 8zm6.406-11.845a1.44 1.44 0 100 2.881 1.44 1.44 0 000-2.881z" />
              </svg>
            </a>
            <a href="#" className="text-white/40 hover:text-[#F2A7C3] transition-colors duration-300">
              <span className="sr-only">LinkedIn</span>
              <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                <path d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.79-1.75-1.764s.784-1.764 1.75-1.764 1.75.79 1.75 1.764-.783 1.764-1.75 1.764zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z" />
              </svg>
            </a>
          </div> */}
        </div>
      </div>
    </footer>
  );
}
