export { };

declare global {
  interface FileSystemDirectoryHandle
    extends AsyncIterable<FileSystemHandle> { }
}

