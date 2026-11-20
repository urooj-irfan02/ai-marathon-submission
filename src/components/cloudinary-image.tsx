"use client";

import Image, { type ImageLoaderProps } from "next/image";

/**
 * Serves Cloudinary assets through Cloudinary's own on-the-fly transforms
 * (right-sized, auto-format, auto-quality) instead of Next's image optimizer,
 * so there is nothing to allow-list and no double processing.
 */
function withTransform(src: string, transform: string) {
  return src.includes("/upload/")
    ? src.replace("/upload/", `/upload/${transform}/`)
    : src;
}

const fitLoader = ({ src, width }: ImageLoaderProps) =>
  withTransform(src, `c_limit,w_${width},q_auto,f_auto`);

const squareLoader = ({ src, width }: ImageLoaderProps) =>
  withTransform(src, `ar_1:1,c_fill,g_auto,w_${width},q_auto,f_auto`);

interface CloudinaryImageProps {
  /** The stored `https://res.cloudinary.com/…` delivery URL. */
  src: string;
  alt: string;
  width: number;
  height: number;
  /** Crop to a square thumbnail focused on the subject. */
  square?: boolean;
  sizes?: string;
  className?: string;
}

export function CloudinaryImage({
  src,
  alt,
  width,
  height,
  square,
  sizes,
  className,
}: CloudinaryImageProps) {
  return (
    <Image
      loader={square ? squareLoader : fitLoader}
      src={src}
      alt={alt}
      width={width}
      height={height}
      sizes={sizes}
      className={className}
    />
  );
}
