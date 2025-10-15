import Link from 'next/link'
import React from 'react'

const Navbar = () => {
  return (
    <div className=' gap-5 flex'>

<Link href={'/students-entry'} className=' bg-red-500 text-amber-50' >Students Entry</Link>
<Link href={'/fee-settings'} className=' bg-red-500 text-amber-50' >Fee Settings</Link>
<Link href={'/fee-entry'} className=' bg-red-500 text-amber-50' >Fee Entry</Link>
<Link href={'/ledger'} className=' bg-red-500 text-amber-50' >Ledger</Link>
<Link href={'/staff_entry'} className=' bg-red-500 text-amber-50' >Staff Entry</Link>




    </div>
  )
  
}

export default Navbar