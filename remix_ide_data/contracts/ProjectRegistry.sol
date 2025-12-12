// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "./SaarthiCoin.sol";

/**
 * @title ProjectRegistry
 * @dev Manages farmers, validators, green projects, and mints SaarthiCoin
 *      to farmers when validators verify a project.
 */
contract ProjectRegistry {
    SaarthiCoin public token;
    address public owner;   // admin / regulator

    modifier onlyOwner() {
        require(msg.sender == owner, "Not owner");
        _;
    }

    enum Status { Pending, Verified }

    struct Project {
        address farmer;
        string projectType;   // e.g. "Solar pump", "Tree plantation"
        string offChainHash;  // IPFS/DB reference or description
        Status status;
    }

    Project[] public projects;
    mapping(address => bool) public isFarmer;
    mapping(address => bool) public isVerifier;

    event FarmerRegistered(address farmer);
    event VerifierAdded(address verifier);
    event ProjectCreated(uint indexed projectId, address farmer);
    event ProjectVerified(uint indexed projectId, address farmer, uint256 amount);

    constructor(address tokenAddress) {
        owner = msg.sender;                  // deployer = regulator
        token = SaarthiCoin(tokenAddress);   // link SaarthiCoin token
    }

    // ---------- ROLE MANAGEMENT ----------

    function registerFarmer() external {
        require(!isFarmer[msg.sender], "Already farmer");
        isFarmer[msg.sender] = true;
        emit FarmerRegistered(msg.sender);
    }

    function addVerifier(address v) external onlyOwner {
        isVerifier[v] = true;
        emit VerifierAdded(v);
    }

    // ---------- PROJECT LOGIC ----------

    function createProject(
        string calldata projectType,
        string calldata offChainHash
    ) external {
        require(isFarmer[msg.sender], "Not farmer");

        projects.push(
            Project({
                farmer: msg.sender,
                projectType: projectType,
                offChainHash: offChainHash,
                status: Status.Pending
            })
        );

        emit ProjectCreated(projects.length - 1, msg.sender);
    }

    function verifyAndMint(uint256 projectId, uint256 amount) external {
        require(isVerifier[msg.sender], "Not validator");
        require(projectId < projects.length, "Invalid project id");

        Project storage p = projects[projectId];
        require(p.status == Status.Pending, "Already verified");

        p.status = Status.Verified;
        token.mintToFarmer(p.farmer, amount);
        emit ProjectVerified(projectId, p.farmer, amount);
    }

    // ---------- VIEW HELPERS ----------

    function getProjectsCount() external view returns (uint256) {
        return projects.length;
    }
}
