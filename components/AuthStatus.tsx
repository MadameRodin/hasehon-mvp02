'use client'

import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'

type AuthUser = {
  id: string
  email?: string
}

export default function AuthStatus() {
  const [user, setUser] = useState<AuthUser | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const loadUser = async () => {
      const {
        data: { user },
      } = await supabase.auth.getUser()

      if (user) {
        setUser({
          id: user.id,
          email: user.email ?? '',
        })
      } else {
        setUser(null)
      }

      setLoading(false)
    }

    loadUser()
  }, [])

  if (loading) {
    return <p className="text-sm text-gray-500 mb-4">ログイン状態を確認中...</p>
  }

  if (!user) {
    return <p className="text-sm text-red-500 mb-4">未ログインです</p>
  }

  return (
    <div className="mb-4 text-sm text-gray-600">
      <div>ログイン中：{user.email}</div>
      <div className="text-xs text-gray-400 break-all">user_id：{user.id}</div>
    </div>
  )
}