'use client'

import { useState } from "react"
import { motion } from "motion/react"
import Link from "next/link"
import { usePathname } from "next/navigation"

import {
  RiAlbumFill,
  RiAlbumLine,
  RiArrowLeftSLine,
  RiArrowRightSLine,
  RiDiscFill,
  RiDiscLine,
} from "react-icons/ri"
import { TbDisc, TbDiscFilled } from "react-icons/tb"
import { IoListCircle, IoListCircleOutline } from "react-icons/io5"

export default function Sidebar() {
  const [collapsed, setCollapsed] = useState(false)
  const pathname = usePathname()

  const expandedBtn = "btn-sidebar neu-black w-full px-3 py-2 gap-3 group"
  const collapsedBtn = "btn-sidebar neu-black p-2 group"

  const navItems = [
    {
      label: "Library",
      href: "/",
      icon: RiAlbumLine,
      iconActive: RiAlbumFill,
    },
    {
      label: "Artists",
      href: "/artists",
      icon: RiDiscLine,
      iconActive: RiDiscFill,
    },
    {
      label: "Albums",
      href: "/albums",
      icon: TbDisc,
      iconActive: TbDiscFilled,
    },
    {
      label: "Playlist",
      href: "/playlist",
      icon: IoListCircleOutline,
      iconActive: IoListCircle,
    },
  ]

  const activeIndex = navItems.findIndex(item =>
    item.href === "/"
      ? pathname === "/"
      : pathname.startsWith(item.href)
  )

  return (
    <motion.aside
      layout
      initial={false}
      animate={{
        width: collapsed ? 64 : 208,
        x: collapsed ? -4 : 0,
      }}
      transition={{
        type: "spring",
        stiffness: 280,
        damping: 24,
        mass: 0.9,
      }}
      className={`
        bg-white/5 shadow-lg
        ${collapsed
          ? "h-full rounded-r-2xl"
          : "m-2 mr-1 rounded-2xl"
        }
      `}
    >
      <motion.div layout className="h-full p-3 flex flex-col">
        {collapsed ? (
          <>
            <div className="flex flex-col items-center gap-4">
              <img
                src="waxplayer_icon_dark.png"
                alt="Icon"
                className="h-8"
              />

              <nav className="flex flex-col gap-2">
                {navItems.map((item, index) => {
                  const Icon =
                    index === activeIndex
                      ? item.iconActive
                      : item.icon

                  return (
                    <Link key={item.href} href={item.href}>
                      <button
                        className={`${collapsedBtn} ${index === activeIndex ? "bg-white/10 text-[#cba6f7]!" : ""
                          }`}
                      >
                        <Icon size={22} />
                      </button>
                    </Link>
                  )
                })}
              </nav>
            </div>

            <div className="flex-1" />

            <button
              onClick={() => setCollapsed(false)}
              className="btn-sidebar neu-black p-2 w-min group"
            >
              <RiArrowRightSLine size={22} />
            </button>
          </>
        ) : (
          <>
            <div className="mb-4 mt-2 flex items-center justify-center">
              <img
                src="waxplayer_dark.svg"
                alt="Wax Player"
                className="h-8"
              />
            </div>

            <nav className="flex flex-col gap-2">
              {navItems.map((item, index) => {
                const Icon =
                  index === activeIndex
                    ? item.iconActive
                    : item.icon

                return (
                  <Link key={item.href} href={item.href}>
                    <button
                      className={`${expandedBtn} ${index === activeIndex ? "bg-white/10 text-[#cba6f7]!" : ""
                        }`}
                    >
                      <Icon size={22} />
                      <span className="text-sm">{item.label}</span>
                    </button>
                  </Link>
                )
              })}
            </nav>

            <div className="flex-1" />

            <div className="flex items-center justify-between">
              <button
                onClick={() => setCollapsed(true)}
                className="btn-sidebar neu-black p-2 w-min group"
              >
                <RiArrowLeftSLine size={22} />
              </button>
              <motion.div
                initial={{ filter: "blur(10px)", opacity: 0, y: 5 }}
                animate={{ filter: "blur(0px)", opacity: 1, y: 0 }}
                transition={{ duration: 0.25, delay: 0.3, ease: "easeOut" }}
                className="neu-black-card-carved bg-black/20 rounded-lg px-4 py-2.5 inline-flex items-center gap-3"
              >
                <div className="flex items-center">
                  {/* Version Name */}
                  <span className="text-[14px] bg-radial from-green-500 to-green-200 bg-clip-text text-transparent font-black tracking-wider">
                    v1
                  </span>

                  {/* Vertical Divider Div */}
                  <div className="mx-2 w-px h-3 bg-white/10 self-center" />

                  {/* Build Number */}
                  <span className="text-white/60 font-mono text-[10px] uppercase">
                    build_001
                  </span>
                </div>
              </motion.div>
            </div>
          </>
        )}
      </motion.div>
    </motion.aside>
  )
}

