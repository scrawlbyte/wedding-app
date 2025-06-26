import { NextResponse } from 'next/server'

export async function GET(request: Request) {
  // your logic here
  return NextResponse.json({ message: 'Hello from API route!' })
}
