import { describe, it, expect } from 'vitest';
import { euclideanAlgorithm, extendedEuclidean, modInverse, modExpWithSteps, eulerPhi, findPrimitiveRoots, gf256Mul, gf256Inv } from '../mathCrypto';
import { caesarCipher, affineCipher, vigenereCipher, playfairCipher, columnarTransposition, frequencyAnalysis, friedmanKeyLengthTest } from '../classicalCiphers';
import { runLFSR, runBBS, simulateBlockMode } from '../streamAndModes';
import { desProcessBlock, desSBoxLookup, aes128ProcessBlock, AES_SBOX } from '../symmetricCiphers';
import { rsaKeyGen, rsaEncrypt, rsaDecrypt, rsaSign, rsaVerify, elGamalEncrypt, elGamalSignAndVerify, diffieHellmanExchange, sha1WithTrace, cbcMacAes128 } from '../asymmetricAndHash';

describe('Arithmétique modulaire & GF(2^8)', () => {
  it('pgcd(42, 30)=6, inv(3 mod 40)=27, 51447^21 mod 17=14', () => {
    expect(euclideanAlgorithm(42, 30).gcd).toBe(6);
    const ext = extendedEuclidean(40, 3);
    expect(40 * ext.u + 3 * ext.v).toBe(1);
    expect(modInverse(3, 40).inverse).toBe(27);
    expect(modExpWithSteps(51447, 21, 17).result).toBe(14);
    expect(eulerPhi(55).phi).toBe(40);
    expect(findPrimitiveRoots(7)).toContain(3);
    expect(gf256Inv(0xc2)).toBe(0x2f);
    expect(gf256Mul(0xc2, 0x2f)).toBe(1);
    expect(AES_SBOX[0xc2]).toBe(0x25);
  });
});

describe('Cryptosystèmes classiques & Cryptanalyse', () => {
  it('César, Affine, Vigenère, Vernam, Playfair, Transposition & Friedman', () => {
    expect(caesarCipher('bonjour tout le monde', 3, 'encrypt').output).toBe('ERQMRXUWRXWOHPRQGH');
    expect(caesarCipher('HMNKKWJIJHJXFW', 5, 'decrypt').output).toBe('CHIFFREDECESAR');
    expect(affineCipher('HGAHYRAEFTGAGRHDGAGMOEHIYRAAOTZGAGJGKFDGAZGSBINNTGKGRHENNIRG', 7, 4, 'decrypt').output)
      .toBe('TESTONSAPRESENTLESEQUATIONSSURDESEXEMPLESDECHIFFREMENTAFFINE');
    expect(vigenereCipher('CHIFFRE DE VIGENERE', 'FPBM', 'encrypt').output).toBe('HWJRKGFPJKJSJCFDJ');
    expect(vigenereCipher('MASQUEJETABLE', 'XCAATELPRVGZC', 'encrypt').output).toBe('JCSQNIUTKVHKG');
    expect(playfairCipher("Cache l'or dans la souche de l'arbre", 'exemple playfair', 'encrypt', true).output)
      .toBe('BYDBXEQIBFJUERVJTDBLBMERAHAL');
    expect(columnarTransposition('VENEZ NOUS AIDER AU PORT DE BREST', 'DELIVRANCE', 'encrypt', true).output)
      .toBe('OPTSRYVIDEDEATZERRNEBUOXNUSZAE');
    expect(frequencyAnalysis("Un enfant n'a pas d'aversion pour la laideur de sa mere").ic).toBeGreaterThan(0.07);
    expect(friedmanKeyLengthTest('YTTFTCTMUGFEJCUXFRSKUIBZFAZEJHVDQTDTNUGDJBFZYSFHNVOQWT', 5)[3].groupICs[0]).toBeCloseTo(0.07692, 4);
  });
});

describe('Flot (LFSR, BBS) & Modes opératoires', () => {
  it('LFSR périodes 7, 15, 5 & inversion des 5 modes', () => {
    expect(runLFSR([1,0,0], [0,1,1], 10).period).toBe(7);
    expect(runLFSR([1,0,0,0], [0,0,1,1], 20).period).toBe(15);
    expect(runLFSR([1,0,0,0], [1,1,1,1], 10).period).toBe(5);
    expect(runBBS(11, 19, 3, 12).valid).toBe(true);
    const msg = [0x41, 0x41, 0x42, 0x43];
    for (const mode of ['ECB','CBC','CFB','OFB','CTR'] as const) {
      const enc = simulateBlockMode(msg, 0x5a, 0x13, mode, 'encrypt').outputBlocks;
      expect(simulateBlockMode(enc, 0x5a, 0x13, mode, 'decrypt').outputBlocks).toEqual(msg);
    }
  });
});

describe('DES & AES-128 (Vecteurs officiels)', () => {
  it('DES S1(101100)=0010, NIST DES & FIPS-197 AES-128', () => {
    expect(desSBoxLookup(0, '101100').fourBits).toBe('0010');
    const desEnc = desProcessBlock('0123456789ABCDEF', '133457799BBCDFF1', 'encrypt');
    expect(desEnc.outputHex).toBe('85E813540F0AB405');
    expect(desProcessBlock(desEnc.outputHex, '133457799BBCDFF1', 'decrypt').outputHex).toBe('0123456789ABCDEF');

    const aesEnc = aes128ProcessBlock('3243F6A8885A308D313198A2E0370734', '2B7E151628AED2A6ABF7158809CF4F3C', 'encrypt');
    expect(aesEnc.outputHex).toBe('3925841D02DC09FBDC118597196A0B32');
    expect(aes128ProcessBlock(aesEnc.outputHex, '2B7E151628AED2A6ABF7158809CF4F3C', 'decrypt').outputHex).toBe('3243F6A8885A308D313198A2E0370734');
  });
});

describe('RSA, ElGamal, DH, SHA-1 & CBC-MAC', () => {
  it('vérifie tous les exemples du cours et FIPS 180-4', () => {
    const k = rsaKeyGen(5, 11, 3);
    expect(k.d).toBe(27);
    expect(rsaEncrypt(4, 3, 55)).toBe(9);
    expect(rsaDecrypt(9, 27, 55)).toBe(4);
    expect(rsaVerify(4, rsaSign(4, 27, 55), 3, 55).valid).toBe(true);

    const eg = elGamalEncrypt(11, 2, 4, 3, 6);
    expect([eg.A, eg.y1, eg.y2, eg.decrypted]).toEqual([5, 9, 4, 3]);
    expect(elGamalSignAndVerify(467, 2, 127, 100, 213).signatureValid).toBe(true);
    expect(elGamalSignAndVerify(29, 2, 12, 26, 5).signatureValid).toBe(true);
    expect(diffieHellmanExchange(23, 3, 6, 15).aliceSecret).toBe(9);
    expect(sha1WithTrace('abc').digestHex).toBe('A9993E364706816ABA3E25717850C26C9CD0D89D');
    expect(cbcMacAes128('FSA', '2B7E151628AED2A6ABF7158809CF4F3C').macHex)
      .not.toBe(cbcMacAes128('FSB', '2B7E151628AED2A6ABF7158809CF4F3C').macHex);
  });
});
