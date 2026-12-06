import Image from 'next/image'
import ManReadingBook from '@/public/man reading book.webp'

export default function SignIn() {
  return (
    <div className='h-full bg-[#f8f2ea] flex'>
        <div className='relative'>
            <Image src={ManReadingBook} fill priority sizes="(min-width: 1024px) 50vw, 100vw" className='object-cover' alt="Man Reading Book"/>
        </div>
        <div className='flex-1'></div>
    </div>
  )
}