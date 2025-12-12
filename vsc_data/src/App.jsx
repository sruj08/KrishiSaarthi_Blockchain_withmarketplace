import { useEffect, useState } from "react";
import { ethers } from "ethers";
import {
  TOKEN_ADDRESS,
  REGISTRY_ADDRESS,
  MARKETPLACE_ADDRESS,
  TOKEN_ABI,
  REGISTRY_ABI,
  MARKETPLACE_ABI,
} from "./contracts";

function App() {
  const [provider, setProvider] = useState(null);
  const [signer, setSigner] = useState(null);
  const [address, setAddress] = useState("");
  const [role, setRole] = useState({ farmer: false, verifier: false, admin: false });
  const [tokenBalance, setTokenBalance] = useState("0");

  const [tokenContract, setTokenContract] = useState(null);
  const [registryContract, setRegistryContract] = useState(null);
  const [marketplaceContract, setMarketplaceContract] = useState(null);

  const [projects, setProjects] = useState([]);
  const [listings, setListings] = useState([]);

  // farmer inputs
  const [projectType, setProjectType] = useState("");
  const [projectHash, setProjectHash] = useState("");

  // validator inputs
  const [verifyId, setVerifyId] = useState("");
  const [verifyAmount, setVerifyAmount] = useState("");

  // admin
  const [newVerifier, setNewVerifier] = useState("");

  // marketplace
  const [approveAmount, setApproveAmount] = useState("");
  const [listAmount, setListAmount] = useState("");
  const [buyAmounts, setBuyAmounts] = useState({});

  const [statusMsg, setStatusMsg] = useState("");

  // -------- CONNECT WALLET --------
  const connectWallet = async () => {
    if (!window.ethereum) {
      alert("Install MetaMask first");
      return;
    }
    try {
      const _provider = new ethers.providers.Web3Provider(window.ethereum);
      await _provider.send("eth_requestAccounts", []);
      const _signer = _provider.getSigner();
      const _address = await _signer.getAddress();

      const token = new ethers.Contract(TOKEN_ADDRESS, TOKEN_ABI, _signer);
      const registry = new ethers.Contract(REGISTRY_ADDRESS, REGISTRY_ABI, _signer);
      const marketplace = new ethers.Contract(
        MARKETPLACE_ADDRESS,
        MARKETPLACE_ABI,
        _signer
      );

      setProvider(_provider);
      setSigner(_signer);
      setAddress(_address);
      setTokenContract(token);
      setRegistryContract(registry);
      setMarketplaceContract(marketplace);

      setStatusMsg("Connected: " + _address);
    } catch (err) {
      console.error(err);
      setStatusMsg("Error connecting wallet");
    }
  };

  // -------- LOAD DATA --------
  const loadData = async () => {
    if (!tokenContract || !registryContract || !marketplaceContract || !address) return;

    try {
      const [
        isFarmer,
        isVerifier,
        ownerAddr,
        balance,
        projectCount,
        listingCount,
      ] = await Promise.all([
        registryContract.isFarmer(address),
        registryContract.isVerifier(address),
        registryContract.owner(),
        tokenContract.balanceOf(address),
        registryContract.getProjectsCount(),
        marketplaceContract.getListingsCount(),
      ]);

      setRole({
        farmer: isFarmer,
        verifier: isVerifier,
        admin: ownerAddr.toLowerCase() === address.toLowerCase(),
      });

      setTokenBalance(ethers.utils.formatEther(balance));

      // projects
      const projTemp = [];
      for (let i = 0; i < projectCount; i++) {
        const p = await registryContract.projects(i);
        projTemp.push({
          id: i,
          farmer: p.farmer,
          projectType: p.projectType,
          offChainHash: p.offChainHash,
          status: p.status,
        });
      }
      setProjects(projTemp);

      // listings
      const listTemp = [];
      for (let i = 0; i < listingCount; i++) {
        const l = await marketplaceContract.listings(i);
        listTemp.push({
          id: i,
          seller: l.seller,
          totalAmount: l.totalAmount,
          remainingAmount: l.remainingAmount,
          active: l.active,
        });
      }
      setListings(listTemp);
    } catch (err) {
      console.error("loadData error:", err);
    }
  };

  useEffect(() => {
    if (tokenContract && registryContract && marketplaceContract && address) {
      loadData();
    }
  }, [tokenContract, registryContract, marketplaceContract, address]);

  // -------- ADMIN ACTIONS --------
  const handleAddVerifier = async () => {
    try {
      const tx = await registryContract.addVerifier(newVerifier);
      setStatusMsg("Adding validator...");
      await tx.wait();
      setStatusMsg("Validator added!");
      setNewVerifier("");
      loadData();
    } catch (err) {
      console.error(err);
      setStatusMsg("Error adding validator");
    }
  };

  // -------- FARMER ACTIONS --------
  const handleRegisterFarmer = async () => {
    try {
      const tx = await registryContract.registerFarmer();
      setStatusMsg("Registering farmer...");
      await tx.wait();
      setStatusMsg("Farmer registered!");
      loadData();
    } catch (err) {
      console.error(err);
      setStatusMsg("Error registering farmer");
    }
  };

  const handleCreateProject = async () => {
    try {
      const tx = await registryContract.createProject(projectType, projectHash);
      setStatusMsg("Creating project...");
      await tx.wait();
      setStatusMsg("Project created!");
      setProjectType("");
      setProjectHash("");
      loadData();
    } catch (err) {
      console.error(err);
      setStatusMsg("Error creating project");
    }
  };

  // -------- VALIDATOR ACTIONS --------
  const handleVerifyAndMint = async () => {
    try {
      const tx = await registryContract.verifyAndMint(
        parseInt(verifyId),
        ethers.utils.parseEther(verifyAmount)
      );
      setStatusMsg("Verifying & minting...");
      await tx.wait();
      setStatusMsg("Project verified & tokens minted!");
      setVerifyId("");
      setVerifyAmount("");
      loadData();
    } catch (err) {
      console.error(err);
      setStatusMsg("Error verifying project");
    }
  };

  // -------- MARKETPLACE ACTIONS --------
  const handleApproveForMarketplace = async () => {
    try {
      const amount = ethers.utils.parseEther(approveAmount);
      const tx = await tokenContract.approve(MARKETPLACE_ADDRESS, amount);
      setStatusMsg("Approving tokens for marketplace...");
      await tx.wait();
      setStatusMsg("Approved! You can create listings now.");
      setApproveAmount("");
    } catch (err) {
      console.error(err);
      setStatusMsg("Error approving tokens");
    }
  };

  const handleCreateListing = async () => {
    try {
      const amount = ethers.utils.parseEther(listAmount);
      const tx = await marketplaceContract.createListing(amount);
      setStatusMsg("Creating listing...");
      await tx.wait();
      setStatusMsg("Listing created!");
      setListAmount("");
      loadData();
    } catch (err) {
      console.error(err);
      setStatusMsg("Error creating listing");
    }
  };

  const handleBuyAmountChange = (id, value) => {
    setBuyAmounts((prev) => ({ ...prev, [id]: value }));
  };

  const handleBuyFromListing = async (id) => {
    try {
      const amountStr = buyAmounts[id];
      if (!amountStr || Number(amountStr) <= 0) {
        alert("Enter amount to buy");
        return;
      }
      const amount = ethers.utils.parseEther(amountStr);
      const tx = await marketplaceContract.buy(id, amount);
      setStatusMsg("Buying tokens from listing...");
      await tx.wait();
      setStatusMsg("Purchase complete!");
      loadData();
    } catch (err) {
      console.error(err);
      setStatusMsg("Error buying from listing");
    }
  };

  // -------- UI --------
  return (
    <div
      style={{
        maxWidth: 1000,
        margin: "0 auto",
        padding: 20,
        fontFamily: "sans-serif",
        color: "white",
        background: "#111",
        minHeight: "100vh",
      }}
    >
      <h1>SaarthiCoin Green Credit Prototype (Sepolia)</h1>

      {!address ? (
        <button onClick={connectWallet}>Connect MetaMask</button>
      ) : (
        <div>
          <p><b>Address:</b> {address}</p>
          <p>
            <b>Roles:</b>{" "}
            {role.admin && "[Admin] "}
            {role.verifier && "[Validator] "}
            {role.farmer && "[Farmer] "}
            {!role.admin && !role.verifier && !role.farmer && "[Buyer/Consumer]"}
          </p>
          <p><b>SaarthiCoin (SARTHI) Balance:</b> {tokenBalance}</p>
        </div>
      )}

      <p style={{ color: "lime" }}>{statusMsg}</p>
      <hr />

      {/* Admin */}
      {role.admin && (
        <div style={{ marginBottom: 20 }}>
          <h2>Admin / Regulator</h2>
          <p>Appoint validators:</p>
          <input
            type="text"
            placeholder="Validator address"
            value={newVerifier}
            onChange={(e) => setNewVerifier(e.target.value)}
            style={{ width: "60%", marginRight: 8 }}
          />
          <button onClick={handleAddVerifier}>Add Validator</button>
        </div>
      )}

      {/* Farmer */}
      {address && (
        <div style={{ marginBottom: 20 }}>
          <h2>Farmer Panel (Generator)</h2>
          {!role.farmer && (
            <button onClick={handleRegisterFarmer}>Register as Farmer</button>
          )}

          {role.farmer && (
            <>
              <h3>Create New Green Project</h3>
              <input
                type="text"
                placeholder="Project type (Tree, Solar, Organic...)"
                value={projectType}
                onChange={(e) => setProjectType(e.target.value)}
                style={{ width: "60%", display: "block", marginBottom: 8 }}
              />
              <input
                type="text"
                placeholder="Off-chain hash / description"
                value={projectHash}
                onChange={(e) => setProjectHash(e.target.value)}
                style={{ width: "60%", display: "block", marginBottom: 8 }}
              />
              <button onClick={handleCreateProject}>Create Project</button>
            </>
          )}
        </div>
      )}

      {/* Validator */}
      {role.verifier && (
        <div style={{ marginBottom: 20 }}>
          <h2>Validator Panel</h2>
          <p>Verify project and mint SaarthiCoin:</p>
          <input
            type="number"
            placeholder="Project ID"
            value={verifyId}
            onChange={(e) => setVerifyId(e.target.value)}
            style={{ width: "30%", marginRight: 8 }}
          />
          <input
            type="text"
            placeholder="Token amount (e.g. 10)"
            value={verifyAmount}
            onChange={(e) => setVerifyAmount(e.target.value)}
            style={{ width: "30%", marginRight: 8 }}
          />
          <button onClick={handleVerifyAndMint}>Verify & Mint</button>
        </div>
      )}

      {/* Projects */}
      <div style={{ marginBottom: 30 }}>
        <h2>All Projects (Visible to Everyone)</h2>
        {projects.length === 0 && <p>No projects yet.</p>}
        {projects.map((p) => (
          <div
            key={p.id}
            style={{
              border: "1px solid #444",
              padding: 10,
              marginBottom: 8,
              borderRadius: 4,
            }}
          >
            <p><b>ID:</b> {p.id}</p>
            <p><b>Farmer:</b> {p.farmer}</p>
            <p><b>Type:</b> {p.projectType}</p>
            <p><b>Off-chain ref:</b> {p.offChainHash}</p>
            <p><b>Status:</b> {p.status === 0 ? "Pending" : "Verified"}</p>
          </div>
        ))}
      </div>

      {/* Marketplace */}
      <div>
        <h2>Marketplace (List & Buy SaarthiCoin)</h2>

        {(role.farmer || Number(tokenBalance) > 0) && (
          <div style={{ marginBottom: 20 }}>
            <h3>For Sellers (Farmers / Holders)</h3>
            <p>1. Approve how many SARTHI marketplace can move.</p>
            <input
              type="text"
              placeholder="Approve amount (e.g. 20)"
              value={approveAmount}
              onChange={(e) => setApproveAmount(e.target.value)}
              style={{ width: "40%", marginRight: 8 }}
            />
            <button onClick={handleApproveForMarketplace}>Approve</button>

            <p style={{ marginTop: 10 }}>2. Create a listing.</p>
            <input
              type="text"
              placeholder="List amount (e.g. 10)"
              value={listAmount}
              onChange={(e) => setListAmount(e.target.value)}
              style={{ width: "40%", marginRight: 8 }}
            />
            <button onClick={handleCreateListing}>Create Listing</button>
          </div>
        )}

        <h3>Active Listings</h3>
        {listings.length === 0 && <p>No listings yet.</p>}
        {listings.map((l) => (
          <div
            key={l.id}
            style={{
              border: "1px solid #555",
              padding: 10,
              marginBottom: 8,
              borderRadius: 4,
            }}
          >
            <p><b>Listing ID:</b> {l.id}</p>
            <p><b>Seller:</b> {l.seller}</p>
            <p>
              <b>Total Amount:</b>{" "}
              {ethers.utils.formatEther(l.totalAmount)} SARTHI
            </p>
            <p>
              <b>Remaining:</b>{" "}
              {ethers.utils.formatEther(l.remainingAmount)} SARTHI
            </p>
            <p><b>Status:</b> {l.active ? "Active" : "Inactive"}</p>

            {l.active && (
              <div style={{ marginTop: 8 }}>
                <input
                  type="text"
                  placeholder="Amount to buy (e.g. 2)"
                  value={buyAmounts[l.id] || ""}
                  onChange={(e) =>
                    handleBuyAmountChange(l.id, e.target.value)
                  }
                  style={{ width: "40%", marginRight: 8 }}
                />
                <button onClick={() => handleBuyFromListing(l.id)}>
                  Buy from this listing
                </button>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

export default App;
