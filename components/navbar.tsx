"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Menu, X, Zap, User, LogOut, ChevronDown, PlusCircle, MessageCircle } from "lucide-react"
import { authToken } from "@/lib/auth"
import { useRouter } from 'next/navigation'
import { useAuth } from "@/apis/auth/useauth"
import { ModeToggle } from "@/components/mode-toggle"

const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:5000'

export function Navbar() {
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const [isDropdownOpen, setIsDropdownOpen] = useState(false)
  const [user, setUser] = useState<any>(null)
  const [mounted, setMounted] = useState(false)
  const router = useRouter()
  const { getMe } = useAuth()

  useEffect(() => {
    setMounted(true)
    const fetchUser = async () => {
      try {
        const response = await getMe()
        if (response.data?.data) {
          setUser(response.data.data)
        }
      } catch (error) {
        console.error("Failed to fetch user:", error)
      }
    }
    fetchUser()
  }, [])

  const handleLogout = async () => {
    await authToken.removeAuthToken()
    router.replace('/login')
  }

  // Helper to get full profile picture URL
  const getProfilePictureUrl = (path: string) => {
    if (!path) return undefined
    if (path.startsWith('http')) return path
    return `${API_BASE_URL}/${path}`
  }

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 bg-background/80 backdrop-blur-xl border-b border-border">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link href="/dashboard" className="flex items-center gap-2 group">
            <div className="relative">
              <Zap className="h-8 w-8 text-primary transition-all group-hover:scale-110" />
              <div className="absolute inset-0 bg-primary/20 blur-xl rounded-full opacity-0 group-hover:opacity-100 transition-opacity" />
            </div>
            <span className="text-xl font-bold text-foreground">
              Skill<span className="text-primary glow-text">Swap</span>
            </span>
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center gap-8">
            <Link href="/dashboard/courses" className="text-muted-foreground hover:text-primary transition-colors">
              Courses
            </Link>
            <Link href="/dashboard/profile" className="text-muted-foreground hover:text-primary transition-colors">
              Profile
            </Link>
            <Link href="/dashboard/community" className="text-muted-foreground hover:text-primary transition-colors">
              Community
            </Link>
            <Link href="/dashboard/chat" className="text-muted-foreground hover:text-primary transition-colors flex items-center gap-1">
              <MessageCircle className="w-4 h-4" />
              Messages
            </Link>
            <Link href="/dashboard/about" className="text-muted-foreground hover:text-primary transition-colors">
              About
            </Link>
          </div>

          {/* Auth Section with Avatar Dropdown */}
          <div className="hidden md:flex items-center gap-3">
            <ModeToggle />

            {/* Avatar Dropdown */}
            <div className="relative">
              <button
                onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                className="flex items-center gap-2 p-1 rounded-full hover:bg-accent transition-colors"
              >
                <div className="w-9 h-9 rounded-full bg-primary/20 flex items-center justify-center overflow-hidden border-2 border-primary/30">
                  {mounted && user?.profilePicture ? (
                    <img
                      src={getProfilePictureUrl(user.profilePicture)}
                      alt={user.name || "User"}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <User className="w-5 h-5 text-primary" />
                  )}
                </div>
                <ChevronDown className={`w-4 h-4 text-muted-foreground transition-transform ${isDropdownOpen ? 'rotate-180' : ''}`} />
              </button>

              {/* Dropdown Menu */}
              {mounted && isDropdownOpen && (
                <div className="absolute right-0 mt-2 w-56 bg-card border border-border rounded-lg shadow-lg overflow-hidden">
                  <div className="p-3 border-b border-border">
                    <p className="font-medium text-foreground">{user?.name || "User"}</p>
                    <p className="text-sm text-muted-foreground truncate">{user?.email || ""}</p>
                  </div>
                  <Link
                    href="/dashboard/create-course"
                    onClick={() => setIsDropdownOpen(false)}
                    className="w-full flex items-center gap-2 px-3 py-2 text-left text-muted-foreground hover:bg-accent hover:text-primary transition-colors"
                  >
                    <PlusCircle className="w-4 h-4" />
                    <span>Create Course</span>
                  </Link>
                  <button
                    onClick={handleLogout}
                    className="w-full flex items-center gap-2 px-3 py-2 text-left text-muted-foreground hover:bg-accent hover:text-primary transition-colors"
                  >
                    <LogOut className="w-4 h-4" />
                    <span>Logout</span>
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Mobile Menu Button */}
          <button className="md:hidden text-foreground" onClick={() => setIsMenuOpen(!isMenuOpen)}>
            {isMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      {isMenuOpen && (
        <div className="md:hidden bg-card border-b border-border">
          <div className="px-4 py-4 space-y-3">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center overflow-hidden border-2 border-primary/30">
                  {mounted && user?.profilePicture ? (
                    <img
                      src={getProfilePictureUrl(user.profilePicture)}
                      alt={user.name || "User"}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <User className="w-5 h-5 text-primary" />
                  )}
                </div>
                <div>
                  <p className="font-medium text-foreground text-sm">{mounted ? (user?.name || "User") : "User"}</p>
                  <p className="text-xs text-muted-foreground truncate">{mounted ? (user?.email || "") : ""}</p>
                </div>
              </div>
              <ModeToggle />
            </div>
            <Link href="/dashboard/courses" className="block text-muted-foreground hover:text-primary transition-colors py-2">
              Courses
            </Link>
            <Link href="/dashboard/profile" className="block text-muted-foreground hover:text-primary transition-colors py-2">
              Profile
            </Link>
            <Link href="/dashboard/community" className="block text-muted-foreground hover:text-primary transition-colors py-2">
              Community
            </Link>
            <Link href="/dashboard/chat" className="block text-muted-foreground hover:text-primary transition-colors py-2">
              Messages
            </Link>
            <Link href="/dashboard/about" className="block text-muted-foreground hover:text-primary transition-colors py-2">
              About
            </Link>
            <div className="pt-3 border-t border-border">
              <Button
                variant="ghost"
                className="w-full justify-start text-muted-foreground hover:text-primary"
                onClick={handleLogout}
              >
                <LogOut className="w-4 h-4 mr-2" />
                Logout
              </Button>
            </div>
          </div>
        </div>
      )}
    </nav>
  )
}
