'use client'

import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Popover, PopoverContent, PopoverTrigger } from "../ui/popover"
import { FaFirefoxBrowser } from "react-icons/fa"

export function Firefox() {

  const isFirefox = navigator.userAgent.toLowerCase().includes('firefox');

  return (
    <Dialog open={isFirefox}>
      <form>
        <DialogContent className="sm:max-w-[425px]" showCloseButton={false}>
          <DialogHeader>
            <DialogTitle className="text-white flex gap-2 items-center">
              Firefox is not supported, *yet* <FaFirefoxBrowser />
            </DialogTitle>

            <DialogDescription className="text-purple-200">
              Firefox support based on cache files is planned for <strong>v3</strong>.
              <br />
              The current version requires browser features that Firefox does not provide.
            </DialogDescription>
          </DialogHeader>

          <div className="grid gap-4 text-sm text-white/80">
            <p>
              This app relies on the <strong>File System Access API</strong>, which is
              required for importing and persisting your music library.
            </p>

            <div className="space-y-2">
              <p className="font-medium text-white">In v1 & v2:</p>
              <ul className="list-disc pl-5 space-y-1">
                <li>Firefox and Firefox-based browsers are <strong>not supported</strong></li>
                <li>Folder-based storage is required</li>
                <li>File System Access API only (no Cache or IndexedDB)</li>
              </ul>
            </div>

            <p>
              Due to limitations in Firefox’s current browser APIs, Firefox support using cache-based storage is planned for
              <strong> v3</strong>.
            </p>

            <p>
              To use the app today, please either switch to a Chromium-based browser or wait for Firefox to add this API (which may never happen)
            </p>
          </div>

          <DialogFooter className="w-full">
            <Popover>
              <PopoverTrigger asChild>
                <Button className="neu-black bg-violet-900 hover:bg-violet-800 flex-1">
                  Use Chromium browser
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-80 p-0 border-white/10 shadow-2xl rounded-2xl overflow-hidden bg-[#0b0614] text-white">
                {/* Header Section */}
                <div className="bg-purple-300/5 p-4 border-b border-white/5">
                  <h3 className="text-sm font-semibold tracking-wide text-slate-100">Available Browsers</h3>
                  <p className="text-[11px] text-slate-400">Select a platform to sync your data.</p>
                </div>

                {/* Grid Section */}
                <div className="p-3 grid grid-cols-1 gap-2">
                  {[
                    { name: "Google Chrome", icon: "/browsers/chrome.svg", desc: "Most popular", url: "https://google.com/chrome" },
                    { name: "Microsoft Edge", icon: "/browsers/edge.svg", desc: "Optimized for Windows", url: "https://microsoft.com/edge" },
                    { name: "Brave", icon: "/browsers/brave.svg", desc: "Privacy focused", url: "https://brave.com" },
                    { name: "Vivaldi", icon: "/browsers/vivaldi.svg", desc: "Power users", url: "https://vivaldi.com" },
                    { name: "Opera", icon: "/browsers/opera.svg", desc: "Built-in VPN", url: "https://opera.com" },
                  ].map((browser) => (
                    <a
                      key={browser.name}
                      href={browser.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-3 p-2.5 rounded-xl transition-all duration-300 hover:bg-[#1f1235] hover:neu-black-hover group cursor-pointer border border-transparent hover:border-white/10"
                    >
                      {/* Icon Container */}
                      <div className="w-10 h-10 flex items-center justify-center bg-[#170f24] rounded-lg border border-white/5 shadow-inner group-hover:scale-105 transition-transform">
                        <img
                          src={browser.icon}
                          alt={browser.name}
                          className="w-6 h-6 saturate-50 group-hover:saturate-100 transition-all duration-300"
                        />
                      </div>

                      {/* Text Labels */}
                      <div className="flex flex-col text-left">
                        <span className="text-xs font-bold text-slate-200 tracking-tight">{browser.name}</span>
                        <span className="text-[10px] text-slate-500 font-medium">{browser.desc}</span>
                      </div>

                      {/* Subtle Arrow */}
                      <div className="ml-auto opacity-0 group-hover:opacity-100 transition-opacity pr-2">
                        <svg className="w-3 h-3 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="9 5l7 7-7 7" />
                        </svg>
                      </div>
                    </a>
                  ))}
                </div>

                {/* Footer Section */}
                <a
                  href="https://www.google.com/search?q=Chromium+Browsers"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="block p-4 text-center text-[11px] font-bold uppercase tracking-widest text-indigo-400 bg-purple-300/5 hover:bg-purple-300/10 transition-all border-t border-purple-300/5"
                >
                  View More Browsers
                </a>
              </PopoverContent>
            </Popover>
            {/* <DialogClose asChild> */}
            {/*   <Button className="neu-white border-0 bg-white text-black hover:bg-white flex-1"> */}
            {/*     Continue anyway */}
            {/*   </Button> */}
            {/* </DialogClose> */}
          </DialogFooter>
        </DialogContent>
      </form>
    </Dialog >
  )
}
