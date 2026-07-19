// import { useState, useEffect } from "react";
// import * as bip39 from "bip39";
// import { HDNodeWallet } from "ethers";
// import { derivePath } from "ed25519-hd-key";
// import { Keypair } from "@solana/web3.js";
// import bs58 from "bs58";
// import { motion, AnimatePresence } from "motion/react";
// import {
//   IconCopy,
//   IconEye,
//   IconEyeOff,
//   IconTrash,
//   IconPlus,
//   IconSun,
//   IconMoon,
//   IconCheck,
//   IconFileImport,
//   IconShieldCheck,
//   IconLock,
//   IconWallet,
//   IconX
// } from "@tabler/icons-react";

// interface Account {
//   index: number;
//   path: string;
//   publicKey: string;
//   privateKey: string;
// }

// function App() {
//   // Theme State
//   const [darkMode, setDarkMode] = useState<boolean>(() => {
//     const saved = localStorage.getItem("odyssey_dark_mode");
//     if (saved) return saved === "true";
//     return window.matchMedia("(prefers-color-scheme: dark)").matches;
//   });

//   // Wallet State
//   const [mnemonic, setMnemonic] = useState<string>(() => {
//     return localStorage.getItem("odyssey_mnemonic") || "";
//   });
//   const [isMnemonicVisible, setIsMnemonicVisible] = useState<boolean>(false);
//   const [ethCount, setEthCount] = useState<number>(() => {
//     return Number(localStorage.getItem("odyssey_eth_count")) || 0;
//   });
//   const [solCount, setSolCount] = useState<number>(() => {
//     return Number(localStorage.getItem("odyssey_sol_count")) || 0;
//   });

//   // Derived Accounts
//   const [ethAccounts, setEthAccounts] = useState<Account[]>([]);
//   const [solAccounts, setSolAccounts] = useState<Account[]>([]);

//   // Navigation & Form State
//   const [activeTab, setActiveTab] = useState<"eth" | "sol">("eth");
//   const [showImportModal, setShowImportModal] = useState<boolean>(false);
//   const [importInput, setImportInput] = useState<string>("");
//   const [importError, setImportError] = useState<string>("");
  
//   // Interactive UI Helpers
//   const [copiedId, setCopiedId] = useState<string | null>(null);
//   const [revealPrivateKeys, setRevealPrivateKeys] = useState<{ [key: string]: boolean }>({});

//   // Synchronize Theme class
//   useEffect(() => {
//     if (darkMode) {
//       document.documentElement.classList.add("dark");
//     } else {
//       document.documentElement.classList.remove("dark");
//     }
//     localStorage.setItem("odyssey_dark_mode", darkMode.toString());
//   }, [darkMode]);

//   // Synchronize LocalStorage
//   useEffect(() => {
//     localStorage.setItem("odyssey_mnemonic", mnemonic);
//   }, [mnemonic]);

//   useEffect(() => {
//     localStorage.setItem("odyssey_eth_count", ethCount.toString());
//   }, [ethCount]);

//   useEffect(() => {
//     localStorage.setItem("odyssey_sol_count", solCount.toString());
//   }, [solCount]);

//   // Derive accounts when mnemonic or count changes
//   useEffect(() => {
//     if (!mnemonic) {
//       setEthAccounts([]);
//       setSolAccounts([]);
//       return;
//     }

//     try {
//       const seed = bip39.mnemonicToSeedSync(mnemonic);

//       // Derive Ethereum accounts using BIP-44 path: m/44'/60'/0'/0/index
//       const newEth: Account[] = [];
//       const masterNode = HDNodeWallet.fromSeed(seed);
//       for (let i = 0; i < ethCount; i++) {
//         const path = `m/44'/60'/0'/0/${i}`;
//         const child = masterNode.derivePath(path);
//         newEth.push({
//           index: i,
//           path,
//           publicKey: child.address,
//           privateKey: child.privateKey,
//         });
//       }
//       setEthAccounts(newEth);

//       // Derive Solana accounts using standard path: m/44'/501'/index'/0'
//       const newSol: Account[] = [];
//       const seedHex = seed.toString("hex");
//       for (let i = 0; i < solCount; i++) {
//         const path = `m/44'/501'/${i}'/0'`;
//         const derived = derivePath(path, seedHex);
//         const keypair = Keypair.fromSeed(derived.key);
//         newSol.push({
//           index: i,
//           path,
//           publicKey: keypair.publicKey.toBase58(),
//           privateKey: bs58.encode(keypair.secretKey),
//         });
//       }
//       setSolAccounts(newSol);
//     } catch (err) {
//       console.error("Failed to derive accounts", err);
//     }
//   }, [mnemonic, ethCount, solCount]);

//   // Actions
//   const handleGenerateWallet = () => {
//     const randomMnemonic = bip39.generateMnemonic();
//     setMnemonic(randomMnemonic);
//     setEthCount(1);
//     setSolCount(1);
//     setIsMnemonicVisible(true);
//   };

//   const handleImportWallet = () => {
//     const trimmed = importInput.trim().replace(/\s+/g, " ");
//     if (bip39.validateMnemonic(trimmed)) {
//       setMnemonic(trimmed);
//       setEthCount(1);
//       setSolCount(1);
//       setImportInput("");
//       setImportError("");
//       setShowImportModal(false);
//       setIsMnemonicVisible(true);
//     } else {
//       setImportError("Invalid mnemonic recovery phrase. Ensure it consists of 12 standard BIP-39 words.");
//     }
//   };

//   const handleClearWallet = () => {
//     if (confirm("Are you sure you want to clear this wallet? Ensure you have backed up your recovery phrase.")) {
//       setMnemonic("");
//       setEthCount(0);
//       setSolCount(0);
//       setIsMnemonicVisible(false);
//       setRevealPrivateKeys({});
//     }
//   };

//   const handleAddAccount = () => {
//     if (activeTab === "eth") {
//       setEthCount((prev) => prev + 1);
//     } else {
//       setSolCount((prev) => prev + 1);
//     }
//   };

//   const handleDeleteAccount = () => {
//     if (activeTab === "eth") {
//       if (ethCount > 0) setEthCount((prev) => prev - 1);
//     } else {
//       if (solCount > 0) setSolCount((prev) => prev - 1);
//     }
//   };

//   const copyToClipboard = (text: string, id: string) => {
//     navigator.clipboard.writeText(text);
//     setCopiedId(id);
//     setTimeout(() => {
//       setCopiedId(null);
//     }, 2000);
//   };

//   const toggleRevealPrivateKey = (key: string) => {
//     setRevealPrivateKeys((prev) => ({
//       ...prev,
//       [key]: !prev[key],
//     }));
//   };

//   const activeAccounts = activeTab === "eth" ? ethAccounts : solAccounts;
//   const activePath = activeTab === "eth" ? "m/44'/60'/0'/0/x" : "m/44'/501'/x'/0'";

//   return (
//     <div className="min-h-screen bg-[#fafafa] text-[#171717] dark:bg-[#0a0a0a] dark:text-[#ededed] font-sans antialiased selection:bg-[#171717] selection:text-white dark:selection:bg-[#white] dark:selection:text-black transition-colors duration-200 relative overflow-hidden pb-24">
      
//       {/* Vercel Mesh Gradient Background */}
//       <div 
//         className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-7xl h-[450px] pointer-events-none opacity-40 dark:opacity-20 z-0 transition-opacity duration-300"
//         style={{
//           background: "radial-gradient(circle at 50% -20%, rgba(0, 124, 240, 0.15) 0%, rgba(121, 40, 202, 0.12) 30%, rgba(255, 0, 128, 0.08) 55%, transparent 80%)"
//         }}
//       />

//       {/* Navigation Header */}
//       <header className="sticky top-0 z-40 w-full border-b border-[#ebebeb] bg-white/80 dark:border-[#222] dark:bg-[#0a0a0a]/80 backdrop-blur-md">
//         <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
//           <div className="flex items-center space-x-3">
//             <div className="relative flex h-8 w-8 items-center justify-center rounded-lg bg-black text-white dark:bg-white dark:text-black font-semibold">
//               O
//               <div className="absolute -bottom-1 -right-1 h-3.5 w-3.5 rounded-full border-2 border-white bg-blue-500 dark:border-black" />
//             </div>
//             <span className="font-mono text-sm font-semibold tracking-wider uppercase">
//               odyssey<span className="text-blue-500 font-sans font-bold">.wallet</span>
//             </span>
//           </div>

//           <div className="flex items-center space-x-4">
//             <button
//               onClick={() => setDarkMode(!darkMode)}
//               className="flex h-8 w-8 items-center justify-center rounded-full border border-[#ebebeb] bg-white text-[#4d4d4d] hover:bg-[#fafafa] dark:border-[#222] dark:bg-[#171717] dark:text-[#a1a1a1] dark:hover:bg-[#222] transition duration-200 cursor-pointer"
//               title="Toggle theme"
//             >
//               {darkMode ? <IconSun size={16} /> : <IconMoon size={16} />}
//             </button>
            
//             {mnemonic && (
//               <button
//                 onClick={handleClearWallet}
//                 className="hidden sm:flex items-center gap-1.5 rounded-full border border-red-200 bg-red-50/50 hover:bg-red-50 text-red-600 dark:border-red-950/50 dark:bg-red-950/20 dark:hover:bg-red-950/40 dark:text-red-400 px-3.5 py-1 text-xs font-semibold tracking-wide transition duration-200 cursor-pointer"
//               >
//                 Clear Wallet
//               </button>
//             )}
//           </div>
//         </div>
//       </header>

//       {/* Main Body Layout */}
//       <main className="relative z-10 mx-auto max-w-4xl px-4 pt-16 sm:px-6">
        
//         {/* Title / Hero Header */}
//         <div className="text-center pb-12">
//           <div className="inline-flex items-center gap-2 rounded-full border border-[#ebebeb] bg-white px-3 py-1 text-[11px] font-medium text-[#888] dark:border-[#222] dark:bg-[#111] dark:text-[#888] mb-4">
//             <IconShieldCheck size={13} className="text-blue-500" />
//             <span>Secure BIP-39 / BIP-44 key derivation engine.</span>
//           </div>
//           <h1 className="text-4xl font-bold tracking-tight sm:text-5xl bg-gradient-to-b from-[#171717] to-[#4d4d4d] dark:from-[#ffffff] dark:to-[#888888] bg-clip-text text-transparent pb-3">
//             Your keys. Deconstructed.
//           </h1>
//           <p className="text-base sm:text-lg text-[#888] max-w-xl mx-auto font-sans font-light">
//             Generate standard recovery phrases, derive cryptographically isolated accounts, and manage your private keys locally in the browser.
//           </p>
//         </div>

//         {/* Mnemonic Generation/Import Area */}
//         {!mnemonic ? (
//           <motion.div
//             initial={{ opacity: 0, y: 15 }}
//             animate={{ opacity: 1, y: 0 }}
//             className="rounded-xl border border-[#ebebeb] bg-white p-6 sm:p-8 dark:border-[#222] dark:bg-[#111] shadow-[0_4px_24px_rgba(0,0,0,0.02)]"
//           >
//             <div className="flex flex-col items-center text-center max-w-md mx-auto py-4">
//               <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#fafafa] border border-[#ebebeb] dark:bg-[#1a1a1a] dark:border-[#222] text-[#888] mb-5">
//                 <IconLock size={22} />
//               </div>
//               <h2 className="text-lg font-semibold tracking-tight">No Wallet Configured</h2>
//               <p className="text-sm text-[#888] mt-2 mb-6">
//                 Start by generating a secure 12-word recovery phrase, or import an existing BIP-39 mnemonic phrase to derive your accounts.
//               </p>
//               <div className="flex flex-col sm:flex-row gap-3 w-full justify-center">
//                 <button
//                   onClick={handleGenerateWallet}
//                   className="inline-flex h-11 items-center justify-center rounded-full bg-[#171717] text-white hover:bg-black dark:bg-white dark:text-black dark:hover:bg-[#fafafa] px-6 text-sm font-semibold shadow-sm transition duration-200 cursor-pointer"
//                 >
//                   <IconPlus size={16} className="mr-1.5" />
//                   Generate Seed Phrase
//                 </button>
//                 <button
//                   onClick={() => setShowImportModal(true)}
//                   className="inline-flex h-11 items-center justify-center rounded-full border border-[#ebebeb] bg-white text-[#171717] hover:bg-[#fafafa] dark:border-[#222] dark:bg-[#111] dark:text-[#ededed] dark:hover:bg-[#1a1a1a] px-6 text-sm font-semibold transition duration-200 cursor-pointer"
//                 >
//                   <IconFileImport size={16} className="mr-1.5" />
//                   Import Seed Phrase
//                 </button>
//               </div>
//             </div>
//           </motion.div>
//         ) : (
//           <div className="space-y-8">
            
//             {/* Active Seed Phrase Panel */}
//             <motion.div
//               initial={{ opacity: 0, y: 15 }}
//               animate={{ opacity: 1, y: 0 }}
//               className="rounded-xl border border-[#ebebeb] bg-white p-6 dark:border-[#222] dark:bg-[#111] shadow-[0_4px_24px_rgba(0,0,0,0.02)]"
//             >
//               <div className="flex items-center justify-between pb-4 border-b border-[#ebebeb] dark:border-[#222] mb-5">
//                 <div className="flex items-center space-x-2">
//                   <span className="flex h-2.5 w-2.5 rounded-full bg-emerald-500 animate-pulse" />
//                   <span className="text-[11px] font-mono tracking-wider uppercase text-[#888] font-bold">
//                     Secret Recovery Phrase
//                   </span>
//                 </div>
//                 <div className="flex items-center space-x-2">
//                   <button
//                     onClick={() => setIsMnemonicVisible(!isMnemonicVisible)}
//                     className="inline-flex h-7 items-center justify-center rounded-md border border-[#ebebeb] bg-white text-[#4d4d4d] hover:bg-[#fafafa] dark:border-[#222] dark:bg-[#171717] dark:text-[#a1a1a1] dark:hover:bg-[#222] px-2.5 text-xs font-medium transition duration-200 cursor-pointer"
//                   >
//                     {isMnemonicVisible ? (
//                       <>
//                         <IconEyeOff size={13} className="mr-1" /> Hide Phrase
//                       </>
//                     ) : (
//                       <>
//                         <IconEye size={13} className="mr-1" /> Reveal Phrase
//                       </>
//                     )}
//                   </button>
//                   <button
//                     onClick={() => copyToClipboard(mnemonic, "mnemonic")}
//                     className="inline-flex h-7 w-7 items-center justify-center rounded-md border border-[#ebebeb] bg-white text-[#4d4d4d] hover:bg-[#fafafa] dark:border-[#222] dark:bg-[#171717] dark:text-[#a1a1a1] dark:hover:bg-[#222] transition duration-200 cursor-pointer"
//                     title="Copy phrase"
//                   >
//                     {copiedId === "mnemonic" ? <IconCheck size={14} className="text-emerald-500" /> : <IconCopy size={14} />}
//                   </button>
//                 </div>
//               </div>

//               {/* Mnemonic Grid */}
//               <div className="relative">
//                 <div 
//                   className={`grid grid-cols-2 sm:grid-cols-4 gap-3 transition-all duration-300 ${
//                     !isMnemonicVisible ? "blur-md select-none pointer-events-none" : ""
//                   }`}
//                 >
//                   {mnemonic.split(" ").map((word, idx) => (
//                     <div 
//                       key={idx}
//                       className="flex items-center rounded-lg border border-[#ebebeb] bg-[#fafafa] dark:border-[#222] dark:bg-[#171717] px-3.5 py-2.5"
//                     >
//                       <span className="text-[10px] font-mono text-[#888] mr-2 w-4">
//                         {idx + 1}
//                       </span>
//                       <span className="font-mono text-sm font-medium tracking-tight">
//                         {word}
//                       </span>
//                     </div>
//                   ))}
//                 </div>

//                 {/* Secure overlay cover when hidden */}
//                 {!isMnemonicVisible && (
//                   <div className="absolute inset-0 flex items-center justify-center bg-transparent z-10">
//                     <button
//                       onClick={() => setIsMnemonicVisible(true)}
//                       className="inline-flex items-center gap-1.5 rounded-full bg-black text-white hover:bg-neutral-900 dark:bg-white dark:text-black dark:hover:bg-neutral-100 px-4 py-2 text-xs font-semibold shadow-md transition duration-200 cursor-pointer"
//                     >
//                       <IconLock size={12} />
//                       Reveal Secret Recovery Phrase
//                     </button>
//                   </div>
//                 )}
//               </div>

//               <div className="mt-5 flex items-center gap-2 rounded-lg bg-amber-50/50 border border-amber-200 dark:bg-amber-950/20 dark:border-amber-900/40 p-3 text-xs text-amber-700 dark:text-amber-300">
//                 <IconShieldCheck size={16} className="shrink-0 text-amber-500" />
//                 <p>
//                   Never share your recovery phrase. It provides full access to all your derived accounts and assets.
//                 </p>
//               </div>
//             </motion.div>

//             {/* Derived Accounts Section */}
//             <div className="space-y-6">
              
//               {/* Tabs for Network & Controls */}
//               <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                
//                 {/* Custom Vercel Pill Tabs */}
//                 <div className="flex rounded-full bg-[#f0f0f0] dark:bg-[#1a1a1a] p-1 self-start">
//                   <button
//                     onClick={() => setActiveTab("eth")}
//                     className={`rounded-full px-5 py-1.5 text-xs font-semibold tracking-wide transition duration-200 cursor-pointer ${
//                       activeTab === "eth" 
//                         ? "bg-white text-black shadow-sm dark:bg-[#2c2c2c] dark:text-white"
//                         : "text-[#888] hover:text-[#171717] dark:hover:text-white"
//                     }`}
//                   >
//                     Ethereum (BIP-44)
//                   </button>
//                   <button
//                     onClick={() => setActiveTab("sol")}
//                     className={`rounded-full px-5 py-1.5 text-xs font-semibold tracking-wide transition duration-200 cursor-pointer ${
//                       activeTab === "sol" 
//                         ? "bg-white text-black shadow-sm dark:bg-[#2c2c2c] dark:text-white"
//                         : "text-[#888] hover:text-[#171717] dark:hover:text-white"
//                     }`}
//                   >
//                     Solana (BIP-44)
//                   </button>
//                 </div>

//                 <div className="flex items-center space-x-2">
//                   <div className="hidden md:flex flex-col text-right">
//                     <span className="text-[10px] font-mono text-[#888] uppercase tracking-wider font-bold">Derivation Standard</span>
//                     <span className="text-xs font-mono font-medium text-[#4d4d4d] dark:text-[#a1a1a1]">
//                       {activePath}
//                     </span>
//                   </div>
                  
//                   <button
//                     onClick={handleAddAccount}
//                     className="inline-flex h-9 items-center justify-center rounded-full bg-[#171717] text-white hover:bg-black dark:bg-white dark:text-black dark:hover:bg-[#fafafa] px-4 text-xs font-bold tracking-wide transition duration-200 cursor-pointer"
//                   >
//                     <IconPlus size={14} className="mr-1" />
//                     Add Account
//                   </button>

//                   <button
//                     onClick={handleDeleteAccount}
//                     disabled={activeAccounts.length === 0}
//                     className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#ebebeb] bg-white text-red-500 hover:bg-red-50/50 disabled:opacity-50 dark:border-[#222] dark:bg-[#111] dark:hover:bg-red-950/20 transition duration-200 cursor-pointer"
//                     title="Remove last account"
//                   >
//                     <IconTrash size={14} />
//                   </button>
//                 </div>
//               </div>

//               {/* Accounts Container */}
//               <div className="space-y-4">
//                 <AnimatePresence initial={false}>
//                   {activeAccounts.length === 0 ? (
//                     <motion.div
//                       initial={{ opacity: 0 }}
//                       animate={{ opacity: 1 }}
//                       exit={{ opacity: 0 }}
//                       className="rounded-xl border border-dashed border-[#ebebeb] bg-white/40 dark:border-[#222] dark:bg-transparent py-12 text-center"
//                     >
//                       <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-full bg-[#fafafa] border border-[#ebebeb] dark:bg-[#111] dark:border-[#222] text-[#888] mb-3">
//                         <IconWallet size={16} />
//                       </div>
//                       <p className="text-xs text-[#888]">No derived accounts generated yet.</p>
//                       <button
//                         onClick={handleAddAccount}
//                         className="mt-3 text-xs text-blue-500 font-semibold hover:underline"
//                       >
//                         Create first account
//                       </button>
//                     </motion.div>
//                   ) : (
//                     activeAccounts.map((account) => {
//                       const accountId = `${activeTab}_${account.index}`;
//                       const isRevealed = !!revealPrivateKeys[accountId];
                      
//                       return (
//                         <motion.div
//                           key={accountId}
//                           initial={{ opacity: 0, y: 10 }}
//                           animate={{ opacity: 1, y: 0 }}
//                           exit={{ opacity: 0, y: -10 }}
//                           className="rounded-xl border border-[#ebebeb] bg-white p-5 dark:border-[#222] dark:bg-[#111] shadow-[0_4px_16px_rgba(0,0,0,0.01)] hover:border-[#888]/30 dark:hover:border-neutral-700 transition duration-200"
//                         >
//                           <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-[#ebebeb] dark:border-[#222] pb-3 mb-4">
//                             <div className="flex items-center space-x-2">
//                               <span className="font-mono text-xs font-bold tracking-tight bg-[#f0f0f0] text-black dark:bg-[#222] dark:text-[#a1a1a1] px-2 py-0.5 rounded-md">
//                                 #{account.index}
//                               </span>
//                               <span className="text-xs font-semibold tracking-tight">
//                                 {activeTab === "eth" ? "Ethereum Wallet" : "Solana Wallet"}
//                               </span>
//                             </div>
//                             <div className="flex items-center space-x-2 text-xs font-mono text-[#888]">
//                               <span>Path:</span>
//                               <span className="text-[#171717] dark:text-[#ededed] font-medium">
//                                 {account.path}
//                               </span>
//                             </div>
//                           </div>

//                           <div className="space-y-3.5">
//                             {/* Address/Public Key Row */}
//                             <div>
//                               <label className="block text-[10px] font-mono text-[#888] uppercase tracking-wider mb-1">
//                                 Public Address
//                               </label>
//                               <div className="flex items-center rounded-lg border border-[#ebebeb] bg-[#fafafa] dark:border-[#222] dark:bg-[#171717] p-1.5 pl-3">
//                                 <span className="font-mono text-xs font-medium truncate flex-1 tracking-tight select-all">
//                                   {account.publicKey}
//                                 </span>
//                                 <button
//                                   onClick={() => copyToClipboard(account.publicKey, `${accountId}_pub`)}
//                                   className="h-7 w-7 flex items-center justify-center rounded-md border border-transparent hover:border-[#ebebeb] hover:bg-white text-[#888] hover:text-[#171717] dark:hover:border-[#222] dark:hover:bg-[#111] dark:hover:text-white transition duration-200 cursor-pointer"
//                                   title="Copy Address"
//                                 >
//                                   {copiedId === `${accountId}_pub` ? (
//                                     <IconCheck size={14} className="text-emerald-500" />
//                                   ) : (
//                                     <IconCopy size={14} />
//                                   )}
//                                 </button>
//                               </div>
//                             </div>

//                             {/* Private Key Row */}
//                             <div>
//                               <label className="block text-[10px] font-mono text-[#888] uppercase tracking-wider mb-1">
//                                 Private Key
//                               </label>
//                               <div className="flex items-center rounded-lg border border-[#ebebeb] bg-[#fafafa] dark:border-[#222] dark:bg-[#171717] p-1.5 pl-3">
//                                 <span className="font-mono text-xs font-medium truncate flex-1 tracking-tight select-all">
//                                   {isRevealed 
//                                     ? account.privateKey 
//                                     : "••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••••"}
//                                 </span>
//                                 <div className="flex items-center space-x-1">
//                                   <button
//                                     onClick={() => toggleRevealPrivateKey(accountId)}
//                                     className="h-7 w-7 flex items-center justify-center rounded-md border border-transparent hover:border-[#ebebeb] hover:bg-white text-[#888] hover:text-[#171717] dark:hover:border-[#222] dark:hover:bg-[#111] dark:hover:text-white transition duration-200 cursor-pointer"
//                                     title={isRevealed ? "Hide private key" : "Reveal private key"}
//                                   >
//                                     {isRevealed ? <IconEyeOff size={14} /> : <IconEye size={14} />}
//                                   </button>
//                                   <button
//                                     onClick={() => copyToClipboard(account.privateKey, `${accountId}_priv`)}
//                                     className="h-7 w-7 flex items-center justify-center rounded-md border border-transparent hover:border-[#ebebeb] hover:bg-white text-[#888] hover:text-[#171717] dark:hover:border-[#222] dark:hover:bg-[#111] dark:hover:text-white transition duration-200 cursor-pointer"
//                                     title="Copy Private Key"
//                                   >
//                                     {copiedId === `${accountId}_priv` ? (
//                                       <IconCheck size={14} className="text-emerald-500" />
//                                     ) : (
//                                       <IconCopy size={14} />
//                                     )}
//                                   </button>
//                                 </div>
//                               </div>
//                             </div>
//                           </div>
//                         </motion.div>
//                       );
//                     })
//                   )}
//                 </AnimatePresence>
//               </div>

//               {/* Clear Wallet bottom text */}
//               {mnemonic && (
//                 <div className="flex justify-center pt-4">
//                   <button
//                     onClick={handleClearWallet}
//                     className="sm:hidden inline-flex items-center gap-1.5 rounded-full border border-red-200 bg-red-50/50 hover:bg-red-50 text-red-600 dark:border-red-950/50 dark:bg-red-950/20 dark:hover:bg-red-950/40 dark:text-red-400 px-4 py-2 text-xs font-semibold tracking-wide transition duration-200 cursor-pointer"
//                   >
//                     Clear Wallet Database
//                   </button>
//                 </div>
//               )}

//             </div>
//           </div>
//         )}

//       </main>

//       {/* Import Mnemonic Modal */}
//       <AnimatePresence>
//         {showImportModal && (
//           <div className="fixed inset-0 z-50 flex items-center justify-center px-4">
//             {/* Modal backdrop */}
//             <motion.div
//               initial={{ opacity: 0 }}
//               animate={{ opacity: 1 }}
//               exit={{ opacity: 0 }}
//               onClick={() => setShowImportModal(false)}
//               className="absolute inset-0 bg-black/40 backdrop-blur-sm dark:bg-black/60"
//             />
            
//             {/* Modal Card */}
//             <motion.div
//               initial={{ opacity: 0, scale: 0.95 }}
//               animate={{ opacity: 1, scale: 1 }}
//               exit={{ opacity: 0, scale: 0.95 }}
//               className="relative w-full max-w-lg rounded-xl border border-[#ebebeb] bg-white p-6 shadow-2xl dark:border-[#222] dark:bg-[#111] z-10"
//             >
//               <div className="flex items-center justify-between pb-4 border-b border-[#ebebeb] dark:border-[#222] mb-5">
//                 <div className="flex items-center space-x-2">
//                   <IconFileImport size={18} className="text-blue-500" />
//                   <h3 className="text-base font-semibold">Import recovery phrase</h3>
//                 </div>
//                 <button
//                   onClick={() => setShowImportModal(false)}
//                   className="rounded-lg p-1 text-[#888] hover:bg-[#fafafa] dark:hover:bg-[#1a1a1a] cursor-pointer"
//                 >
//                   <IconX size={16} />
//                 </button>
//               </div>

//               <div className="space-y-4">
//                 <p className="text-xs text-[#888]">
//                   Paste your 12-word secret recovery phrase below. Separate each word with a single space.
//                 </p>
                
//                 <textarea
//                   value={importInput}
//                   onChange={(e) => setImportInput(e.target.value)}
//                   placeholder="word1 word2 word3..."
//                   rows={4}
//                   className="w-full rounded-lg border border-[#ebebeb] bg-[#fafafa] p-3 text-sm font-mono placeholder-[#888] focus:border-black focus:outline-none dark:border-[#222] dark:bg-[#171717] dark:focus:border-white transition"
//                 />

//                 {importError && (
//                   <p className="text-xs text-red-500 font-medium">
//                     {importError}
//                   </p>
//                 )}

//                 <div className="flex gap-3 justify-end pt-2">
//                   <button
//                     onClick={() => setShowImportModal(false)}
//                     className="inline-flex h-9 items-center justify-center rounded-full border border-[#ebebeb] bg-white hover:bg-[#fafafa] px-4 text-xs font-semibold dark:border-[#222] dark:bg-[#111] dark:hover:bg-[#1a1a1a] transition cursor-pointer"
//                   >
//                     Cancel
//                   </button>
//                   <button
//                     onClick={handleImportWallet}
//                     className="inline-flex h-9 items-center justify-center rounded-full bg-black text-white hover:bg-neutral-900 px-5 text-xs font-bold dark:bg-white dark:text-black dark:hover:bg-[#fafafa] transition cursor-pointer"
//                   >
//                     Import Wallet
//                   </button>
//                 </div>
//               </div>
//             </motion.div>
//           </div>
//         )}
//       </AnimatePresence>
//     </div>
//   );
// }

// export default App;
