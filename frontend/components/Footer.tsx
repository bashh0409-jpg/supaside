import Link from "next/link";
import React from "react";


const Footer = () => {
 
  const footerNav =
    "text-xs text-white/50 uppercase  cursor-pointer hover:text-white duration-400 font-semibold";
  return (
    <>
     
      <div className="w-full bg-black p-2 pt-10 text-white">
        <div className="grid min-h-50 w-full grid-cols-2 gap-y-8 p-2 text-white sm:grid-cols-4">
          <div className=" flex-flex-col">
            <p className="text-sm  cursor-pointer font-semibold">Shop</p>

            <div className="mt-3 gap-2 flex flex-col">
              <p className={footerNav}>All</p>{" "}
              <p className={footerNav}>Collections</p>
            </div>
          </div>

          <div className=" flex-flex-col">
            <p className="text-sm  cursor-pointer font-semibold">Assistance</p>

            <div className="mt-3 gap-2 flex flex-col">
              <p className={footerNav}>order & shipping</p>{" "}
              <p className={footerNav}>return & exchange</p>
              <p className={footerNav}>Size guide</p>
              <p className={footerNav}>contact us</p>
            </div>
          </div>

          <div className=" flex-flex-col">
            <p className="text-sm  cursor-pointer font-semibold">Legal</p>

            <div className="mt-3 gap-2 flex flex-col">
              <p className={footerNav}>Terms of service</p>{" "}
              <p className={footerNav}>Privacy policy</p>
            </div>
          </div>

          <div className=" flex-flex-col">
            <p className="text-sm  cursor-pointer font-semibold">Resources</p>

            <div className="mt-3 gap-2 flex flex-col">
              <p className={footerNav}>Feedback</p>
              <p className={footerNav}>News</p>
            </div>
          </div>
        </div>
        <div className="grid w-full grid-cols-2 gap-2 p-4 text-white sm:grid-cols-4">
          <p className="cursor-pointer p-1 text-xs font-semibold duration-500 hover:bg-[#036914] sm:text-sm">
            ©Supaside. All rights reserved{" "}
          </p>
          <p className="cursor-pointer p-1 text-xs font-semibold duration-500 hover:bg-[#036914] sm:text-sm">
            ©2026
          </p>
          <Link
            href="/terms"
            className="cursor-pointer p-1 text-xs font-semibold duration-500 hover:bg-[#036914] sm:text-sm"
          >
            Terms of use
          </Link>
          <Link
            href="/privacy"
            className="cursor-pointer p-1 text-xs font-semibold duration-500 hover:bg-[#036914] sm:text-sm"
          >
            Privacy policy
          </Link>
        </div>
        <div className="h-[clamp(3rem,14vw,16rem)] w-full overflow-hidden">
          <p className="relative cursor-pointer whitespace-nowrap text-center text-[clamp(3.25rem,18vw,25rem)] font-bold leading-none tracking-tighter">
            Supaside
          </p>
        </div>
      </div>
    </>
  );
};

export default Footer;
