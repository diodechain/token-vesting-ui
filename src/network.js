import Web3 from 'web3'

const Network = function (url) {
  const instance = new Web3(url);
  instance.currentProvider.sendAsync = instance.currentProvider.send;

  return {
    accounts: [],

    web3() {
      return instance
    },

    eth() {
      const web3 = this.web3()
      return web3.eth
    },

    provider() {
      return this.web3().currentProvider
    },

    async getAccounts(force) {
      if (!window.ethereum) {
        return this.accounts
      }
      if (force) {
        this.accounts = await window.ethereum.request({ method: 'eth_requestAccounts' });
      } else {
        try {
          this.accounts = await window.ethereum.request({ method: 'eth_accounts' });
        } catch (e) {
          this.accounts = []
        }
      }
      return this.accounts
    },

    async ensureChain(expectedChainIdHex, chainConfig) {
      if (!window.ethereum) {
        throw new Error('Please install MetaMask to perform this action')
      }
      if (!expectedChainIdHex) {
        return
      }
      const currentChainId = await window.ethereum.request({ method: 'eth_chainId' })
      if (currentChainId && parseInt(currentChainId, 16) === parseInt(expectedChainIdHex, 16)) {
        return
      }
      try {
        await window.ethereum.request({
          method: 'wallet_switchEthereumChain',
          params: [{ chainId: expectedChainIdHex }]
        })
      } catch (switchError) {
        const isUnrecognizedChain = switchError && (
          switchError.code === 4902 ||
          (switchError.data && switchError.data.originalError && switchError.data.originalError.code === 4902)
        )
        if (isUnrecognizedChain && chainConfig) {
          await window.ethereum.request({
            method: 'wallet_addEthereumChain',
            params: [chainConfig]
          })
        } else {
          throw switchError
        }
      }
    },

    async enabled() {
      if (window.ethereum) {
        const accounts = await window.ethereum.request({ method: 'eth_accounts' })
        return accounts.length > 0;
      }
      return false;
    },

    _web3Callback(resolve, reject) {
      return (error, value) => {
        if (error) reject(error)
        else resolve(value)
      }
    },

    log(msg) {
      console.log(`[Network] ${msg}`)
    }
  }
}

export default Network